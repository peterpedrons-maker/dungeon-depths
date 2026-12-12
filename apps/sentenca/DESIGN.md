# Masmorra do Dado — Documento de design (v0.2)

> Direção aprovada pelo autor em conversa: **"A Sentença"** (história + língua própria).
> Itens marcados **[DECIDIR]** ainda esperam escolha. O vocabulário e a gramática ficam em `LINGUA.md`.
> Imagens de referência de estilo em `docs/lingua/`.

## Índice: como é hoje (leia isto primeiro)

Este arquivo é o **diário do projeto**: as seções estão em ordem de data e as mais novas valem sobre as antigas. Para saber **como uma coisa é
hoje**, vá pela tabela abaixo (a seção que vale). **Onde estamos e o que vem**: `ROTEIRO.md`. Atualizar esta tabela quando uma seção nova
substituir uma antiga.

| assunto | vale hoje | substituído (só histórico) |
|---|---|---|
| as faces do dado | §7c (tabela; Eco = o dado deixa um eco, Pedro 30/11); o dado se **arremessa e se posiciona** | o "sem arremesso" do §7c; Ricochete como quique |
| a abertura (o poço, o Escrivão, pular) | §187 (a cena do poço, vista de baixo); §29, §32 (porta, barulho, olhar para cima), §37, §92, §99 | §9, §15; os planos de fora e os closes da §33 e da §36 |
| o Escrivão (aparência, animação, pano) | §37, §70, §81, §114 | §14, §22, §36 |
| o dado vivo e o rosto | §23, §27, §39, §51 | |
| o caderno (diário, mapa, tutorial, folhas dela, anotações) | §34, §40, §41, §74, §75, §78, §101, §150 (o acabamento); **o caderno achado no Poço, o braseiro que respira (a única exceção da L2) e o aviso da tecla J: §183** | §5 (o plano inicial) |
| a língua e o ensino das palavras | `LINGUA.md`; §24, §84 | |
| as frases acendíveis | §53 a §59 | |
| puzzles: régua, dedução, o enigmista | **a régua nova: §158 e `docs/DIFICULDADE.md`; o motor das leis L2 e L3 (a recusa da Casa, `?duro=1` no cap. 1): §159** (as leis: a sorte ínfima com números, nenhuma dica de mecânica, o erro reseta a sala; as medidas e as faixas; o inventário das ajudas; a auditoria dos caps. 1 e 2); §18, §94 | a régua do §17 (e os números 1 a 10) |
| o escuro da Casa e a cal | §49 | |
| a planta e o level design | §73 (cap. 1), §125 (a regra), §126 (cap. 2) | §20 |
| os furos de luz e as gemas | §69, §72, §73 | |
| arte e luz | §43, §44, §61 a §66, §99, §100; a colisão §124; os panos com peso §151 | |
| som e música | §60, §79, §86, §116; o som do fim do capítulo 2 (o 1º eco, a placa subindo, o quarto do salão de 28 m) §162 | |
| interface (tela inicial, menus, carregamento, falas) | §45, §46, §80, §82, §83, §87, §88, §105, §110, §112, §115; a troca de face e a página das faces do caderno §147; o dado pede o caderno quando o Peso chega §149; o HUD quieto nos momentos de roteiro (sem mira, fantasma nem aviso) §152; **o kit da interface** (a pedra pintada, a estela da tela inicial, as folhas dos espaços, a palavra que acende no sulco) §155 | §28 |
| as perguntas do dado | §42, §118, §119; "toda pergunta chega" no `CLAUDE.md` | |
| os três idiomas | §98 | |
| desempenho | §102, §104, §106 | |
| publicação e estatísticas | §89, §103, §107, §108; os relatórios de erro §148 | |
| a história (a bíblia) | `HISTORIA.md`; §109, §111 | §2 (o resumo inicial) |
| o capítulo 1 (a lista e a curva) | §52, §91, §93, §121; **o fim do capítulo 1 duro (o Claustro, a Memória e o Tribunal com `?duro=1`): §163; a arte delas: §163.1** | §21, §38 |
| o céu das salas sem teto (o Claustro) e a névoa dos pátios | §153; a neblina que desce pela abertura do Claustro, em ondas, com o vento, e a névoa do ar da sala (pós-processo) §154 | a placa de nuvens do §100 |
| o capítulo 2 | §120 (projeto), §122 (a passagem), §123, §126 (planta), §127 a §143, §157 e §160 (uma por sala; §160 = a s18, o fim do capítulo), §161 (o altar do Eco, a linha 2 e o fecho 2→3), §135 (a cena do giz), §156 (a C8 nova); **as salas refeitas pela régua: §165 (a s17), §166 (a s15), §167 (a s10), §169 (a s7), §170 (a s8), §171 (a s1)** | §123 (a s1 antiga: o puzzle das duas grades); §138 (a C8 antiga); §136 (a s10 antiga: o puzzle; a arte, §136.1, continua valendo); §132 (a s7 antiga: o puzzle; a arte, §132.1, continua valendo) |
| próximos passos e ritmo | `ROTEIRO.md`; `HISTORIA.md` F0 | §11, §13 |

## 1. Pitch

Um puzzle de exploração em primeira pessoa, sem combate. O jogador está **condenado**: a masmorra é a sua
**sentença**, escrita numa língua que ele não lê. Cada sala é uma palavra dessa frase, e cumprir a pena é
**aprender a ler**. O dado que ele segura (cada face é uma lei do mundo) é a sua voz, e o giz é a sua mão.

Em português, *sentença* é uma frase e também um veredito. É o título e o motor da história.

Tom: melancólico, curioso, sem humor forçado. Referências: *Chants of Sennaar*, *The Witness*,
*Return of the Obra Dinn*, *The Talos Principle*.

## 2. História (mínima, mas com motivo)

- **Os Contáveis** foram um povo que só falava com pontos de dado. Para eles **dizer era fazer**: uma frase
  só era verdadeira se o dado a confirmasse.
- **Por que o jogador está ali:** foi condenado por eles. A masmorra é a sentença.
- **A virada:** a sentença está **incompleta**. Falta a última palavra, e só o jogador pode escrevê-la.
  O veredito dele **não tem a marca de confirmação do dado**: foi condenado por uma frase que nunca foi lançada.
- **Os três finais** nascem da gramática, não de um menu:
  1. **Cumprir:** confirmar a sentença lançando o dado sobre ela.
  2. **Absolver:** negar a frase (ATRAVESSAR/NÃO).
  3. **Repetir:** lançar o julgamento inteiro de novo (DE NOVO).
- **O crime** nunca é entregue: o jogador o reconstrói por frases, e em partes ele é ambíguo.
- Quem fala: **poucos NPCs** (ecos dos Contáveis) e, sobretudo, **diários achados** de outros condenados. Ver §7b.
- **[DECIDIR]** nome do jogador (ou sem nome), tom exato dos textos de lore, nome do jogo.

## 3. A língua (resumo; detalhe em `LINGUA.md`, vocabulário em `tools/lexicon.mjs`)

- **Escrita por palavra** (um símbolo por palavra), com composição de palavras. Não é cifra de português nem de inglês:
  o jogo é igual em qualquer idioma, e só diário, pensamentos e interface são traduzidos (PT/EN).
- **174 palavras** no vocabulário completo (a primeira versão, com 115, não bastava: faltavam pronomes, perguntas,
  qualidades e verbos básicos; testado com 12 frases típicas de NPC). Definidas desde já para não inventar símbolos
  no meio da produção. Mais palavras só entram se uma frase de lore pedir.
- A **moldura** do símbolo diz a família (coisa, ser, conceito, ligação, posição/tempo); verbos e números não têm moldura.
- Números em **base 6**. Ordem da frase: verbo, número, coisa, marca do dado.

## 4. Como o jogador aprende (regras de design dos puzzles)

**O jogo nunca explica.** Nenhum texto traduzido, nenhum balão dizendo o significado.

**Não há regra fixa.** Cada palavra é ensinada com a ferramenta que fizer mais sentido, e elas se misturam:
- **Demonstração:** o símbolo aparece junto do efeito (em cima de uma tocha apagada; o jogador a acende).
- **Repetição com variação:** o símbolo aparece em outra coisa (mudando só um elemento por vez, para separar a coisa da ação).
- **Uso sozinho:** o símbolo aparece sem ajuda e o jogador precisa aplicá-lo.
- **Altar:** destravar uma face do dado ensina a palavra dela.
- **NPC/eco:** usa a palavra numa fala ou reage a ela.
- **Diário achado:** o registro de outro condenado mostra um símbolo e o que ele achava que significava.

Triangulação continua valendo: toda palavra precisa aparecer em contextos suficientes para ser deduzida.
O que importa é que o jogo nunca diga o significado.

## 5. O Diário (guarda "tudo" do jogador)

Abre a qualquer momento (PC e celular), **inclusive na sala final**. O desafio é entender a língua, não decorar desenhos.

Abas:
- **Dicionário:** cada símbolo visto entra sozinho, marcado **"avistado"**. A página mostra o desenho copiado
  da parede (e a sala onde foi visto) e um espaço para o jogador escrever **o que ele acha que significa**,
  com as próprias palavras. Pode apagar e reescrever à vontade. **O diário nunca diz se está certo.**
- **Mapa:** o minimapa com as marcações persistentes do jogador (já planejado).
- **Textos:** lore achada (inscrições, bilhetes, falas dos ecos).
- **Faces:** as seis faces do dado, com o que o jogador já descobriu de cada uma.
- **Anotações livres.**

Sem miniatura da cena na página (seria dica demais).

## 6. Como o jogador escreve

- A superfície de escrita é **lisa**: sem grade, sem rastro, sem guia.
- O jogador consulta o **diário** (o que viu e o que ele mesmo anotou) e escreve **de memória** com o giz.
- Os puzzles de escrita são **frases talhadas com uma lacuna lisa**: o jogador completa a palavra que falta,
  deduzindo pelo que viu na sala.
- Errou: **nada acontece.** A parede não comenta nem lê em voz alta. Acertou: o puzzle reage (a porta abre).
- Técnico: a lacuna é uma área delimitada; o jogo normaliza o traço dentro dela para a grade 3×3 e compara
  com tolerância generosa (principalmente no celular).
- Na sala do veredito não há ajuda alguma: ninguém escreve o veredito por você.

## 7. Como o jogo confirma que o jogador entendeu (sem dizer)

Nunca por um selo no diário. A confirmação é **dentro do mundo**:
1. **Usar a palavra exata num puzzle:** a porta abre, a chama acende, algo reage.
2. **Ecos (NPCs):** os ecos falam em glifos. Usam palavras que o jogador já viu e reagem quando ele
   escreve algo na frente deles.
3. **Textos de lore:** frases onde a palavra aparece de um jeito que só faz sentido com o significado certo.
4. **[DECIDIR]** os balões dos ecos começam só em glifos; **quando uma palavra foi provada pelo uso**, ela passa
   a aparecer em português dentro do balão. Seria a grande recompensa visível, e funciona em qualquer idioma.

## 7b. Conversas e diários achados

**Janela de conversa** (estilo RPG clássico, não balão de HQ): caixa na parte de baixo da tela com o nome de quem fala
e o texto aparecendo letra a letra. Toque ou Espaço avança; segurar acelera. Serve para NPCs e para leituras.

**NPCs: 4 no jogo todo** (decidido; 3D é o trabalho mais caro). Falas curtas. **Um deles é um companheiro que acompanha o jogador** e se liga à história. **[DECIDIR]** quem é ele (ver proposta na conversa: O Boato, O Escrivão ou O Pó).

**Diários achados.** Outros condenados deixaram cadernos pelo caminho, **no mesmo formato do diário do jogador**:
símbolos desenhados com a anotação que a pessoa fez ("acho que é acender"), mais fragmentos da vida dela.
- Servem de **dica sem a voz do jogo**, para desempacar um puzzle.
- Cada autor tem personalidade e um destino (o diário é achado onde ele parou).
- Nem todo diário acerta: um pode errar, dois podem se contradizer, e o jogador resolve testando.
- Alguns falam de **segredos** (áreas opcionais que o autor descobriu).
- Entram na aba **Textos** do diário do jogador.
- Colocados perto de pontos difíceis, também servem de rede de segurança para quem travar.

> Resumo da história (premissa, NPCs, abertura pelo poço, finais): ver `HISTORIA.md`.

## 7c. O dado e o giz: progressão e funções (rascunho cerebral)

- O jogador **não começa com tudo**. **Decidido:** começa com o **dado só com Fogo**; o Peso vem no primeiro altar (o do Tribunal, fim do cap. 1).
  (Atualização: o giz não vem no começo; chega no meio do capítulo 2, deixado pelo Escrivão na mureta do 2º andar da Biblioteca, §84 e §135.)
- As outras faces são destravadas em **altares** (cada altar é um puzzle e ensina a palavra da face).
- Princípio: o dado é **um verbo que se coloca numa coisa**. Menos arremesso e mais posicionar, espelhando a
  gramática da língua (verbo + coisa): colocar o dado de Fogo num braseiro é "ACENDER BRASEIRO".
- **Decidido: sem arremesso.** Só posicionar, com **encaixe** (socket) no braseiro/altar para dar precisão. Colisão do topo dos objetos precisa ser fiel ao modelo 3D.

| Face | Palavra | Proposta (aprovada; detalhes ainda a desenhar) |
|---|---|---|
| Fogo | ACENDER | acende e **revela** (escrita invisível só aparece à luz) |
| Peso | IGUAL | o dado vale o **número da face** em balanças e placas (somas, base 6) |
| Eco (antes, Ricochete) | DE NOVO (também é o glifo pintado na face; decidido pelo Pedro em 02/12, no lugar de ECO) | **Eco: o dado deixa um eco** (decidido pelo Pedro em 30/11, no lugar de "repetir a última ação" e do ricochete físico): o dado posto num lugar e recolhido deixa ali uma cópia fantasma que continua fazendo o que ele fazia (segura o peso na placa, mantém o braseiro aceso), enquanto o dado de verdade vai para outro lugar, até com outra face. Um eco por vez (fazer outro apaga o anterior); o puzzle é escolher o que deixar ecoando e quando. O eco é a testemunha falsa do cap. 3 (linha 3, «VOCÊ ACENDER DE NOVO BOATO»): diz o mesmo que o dado disse. Regras finas (duração, o que o eco não faz, como se lê) ficam para a fase 1 do cap. 3, com o enigmista |
| Troca | EM VEZ DE | troca de lugar o estado de duas coisas, ou duas palavras numa frase talhada (mudando o que ela manda) |
| Deslizar | ENTÃO | define a **ordem** (A dispara B): puzzles de sequência |
| Atravessar | NÃO | nega: apaga o efeito de outra face ou torna algo intangível ("não acender" = apagar) |

## 7d. Quem fala o quê (decidido)

- **O dado é o Boato:** o companheiro do jogador. Fala em glifos, reage ao que o jogador faz (emoção, nunca dica).
- **O Escrivão** é um NPC que o jogador **vai encontrando** pelo caminho (não acompanha o tempo todo). Fala em glifos.
  O jogo terá 4 NPCs além do dado **[DECIDIR]** quem são os outros três.
- **Regra do mundo:** tudo o que é *do mundo* (cenário, NPCs, o dado, ecos, inscrições) fala **em glifos**.
  Tudo o que é **humano** (os **pensamentos do jogador** e os **diários dos outros condenados**) vem **em português**.
  Isso dá um canal natural para dicas raras: os diários e os pensamentos, nunca as vozes do mundo.
- Consequência: a língua **cresce** com o jogo. As 28 palavras da amostra são só o primeiro capítulo; para contar a
  lore inteira em glifos serão necessárias ~80–120 palavras, introduzidas aos poucos. A história só pode dizer o que o
  jogador já consegue ler naquele ponto, o que dita o ritmo. (A planilha em `LINGUA.md` precisa crescer junto.)
- A janela de conversa mostra glifos em linha (mesmo desenho dos entalhes); os pensamentos do jogador aparecem em
  português, em estilo visual diferente.

## 7e. Animações de uso do dado (decidido o conceito)

Cada uso do dado tem uma **animação própria**, e o dado reage como personagem.
- **Fogo (ACENDER):** minicena curta. O jogador fica parado, o dado vai devagar até o braseiro, **começa a se desfazer**
  e vira combustível; a chama acende; depois o dado **renasce** (da cinza, na mão do jogador).
- Cuidados: a 1ª vez é a versão completa; nas seguintes, uma versão curta; dá para **pular** (toque/tecla).
  O jogo não tira o controle de forma brusca (a câmera acompanha de leve). As reações do dado são emocionais e
  **iguais** para acerto e erro (não viram dica).
- **Duração decidida: ~1,5 s no máximo, câmera fixa**, sem cutscene grande. O jogador aperta posicionar, o dado cai devagar,
  queima e volta à mão. Serve só para ele não perder o foco.
- Esboço para as demais faces (ajustáveis depois de ver no jogo) **[DECIDIR]**: Peso (o dado afunda com um estrondo e a placa brilha), Eco (surge uma cópia
  fantasma que repete), Troca (as duas coisas borram e trocam, o dado gira), Deslizar (o dado corre por um trilho
  deixando um rastro), Atravessar (o dado fica translúcido e atravessa).
- Técnica: dissolução por limiar de ruído com borda emissiva, partículas de brasa, sem modelos animados.

## 7f. Aprender conversando (proposta; detalhes **[DECIDIR]**)

Com ~170 palavras, os puzzles sozinhos não ensinam tudo. Canais de aprendizado:
- **Puzzles:** as palavras de puzzle (obrigatórias).
- **Diários achados** (em português, de outros condenados): palavras de história e dicas.
- **NPCs:** conversas em que o NPC fala em glifos e o jogador tenta **decifrar** e **responder**.
- **Inscrições no cenário.**

Regras para a conversa não virar tentativa e erro:
- O NPC **mostra o que diz** (fala e faz: diz "acender o braseiro" e o braseiro acende), então a conversa também é demonstração.
- **Tentativas limitadas por assunto** (ex.: 2). Errou, o NPC perde a paciência e encerra aquele assunto.
- O assunto só **reabre quando o jogador aprendeu algo novo** (ex.: +3 palavras), então não adianta insistir.
- As respostas são montadas com **palavras que o jogador já viu** (escolher peças do diário, sem desenhar).
- Os NPCs seguem as regras de fala (§ `LINGUA.md`): começam com EU, uma palavra nova por frase.

## 8. Estilo visual da escrita

Decidido: **a escrita é branca**, como o giz do jogador.
- **Talhada e pintada de cal:** sulco escavado na pedra e preenchido de branco, com relevo que reage à luz
  das tochas. É o texto dos Contáveis.
- **Envelhecida:** a tinta descascou, ficou o sulco escuro, com sujeira, líquen e rachaduras. A idade da
  inscrição aparece no desgaste.
- **Giz do jogador:** pó branco por cima da pedra lisa, sem escavar. É como o jogador distingue o que é dele.
- Técnico: o relevo é gerado por mapa de altura (traço de cinzel de largura irregular, furos irregulares,
  bordas lascadas) e aplicado como decal com relevo, iluminado pelas luzes do jogo. Passa pelo filtro
  pixelado, então o resultado final é mais "crocante" que as imagens de referência.

## 9. Primeira sala: O Vestíbulo dos Números (rascunho)

Ensina **ACENDER**, **UM, DOIS, TRÊS** e o **giz como escrita**, sem uma palavra de explicação.

1. **Porta 1.** Um braseiro apagado com a frase talhada acima: ACENDER · UM · BRASEIRO. O jogador acende o braseiro
   (já sabe fazer) e a porta abre.
2. **Porta 2.** Três braseiros apagados, frase: ACENDER · DOIS · BRASEIRO. A porta só abre com **exatamente
   dois** acesos ao mesmo tempo. O símbolo de ACENDER repete (2ª vez), e DOIS aparece pela primeira vez.
3. **Porta 3.** Três braseiros já acesos. A frase tem uma **lacuna lisa**: ACENDER · ____ · BRASEIRO.
   O jogador conta os acesos, abre o diário, e escreve TRÊS na lacuna. Abre.
   ACENDER agora aparece sem ajuda (3ª vez).

Solução, ao implementar, vai para `PUZZLES.md` (convenção do projeto).

## 10. Rumo ao produto (Steam / app)

| Área | Plano |
|---|---|
| **Empacotar PC** | Electron (ou Tauri) com o build web atual; atualização via Steam. |
| **Steam** | `steamworks.js`: conquistas, nuvem de saves, overlay; página da loja, trailer, capsule art. |
| **Celular** | PWA hoje; Capacitor para Play Store / App Store depois. |
| **Salvar** | progresso, **diário**, giz e configurações (arquivo no PC, `localStorage` na web). |
| **Menu/Opções** | tela inicial, continuar, qualidade gráfica, volume, sensibilidade, teclas. |
| **Controle** | Gamepad API (Xbox/PlayStation/Steam Deck), dicas na tela por dispositivo. |
| **Acessibilidade** | tamanho do texto do diário, redução de brilho/flash, daltonismo (a língua é em forma, não em cor). |
| **Localização** | como a língua é própria, o jogo fica quase independente de idioma; só diário e interface traduzem. |
| **Qualidade** | metas: 60 fps em PC médio e 30–60 em celular; modos Baixo/Médio/Alto. |
| **Legal** | créditos dos sons (CC BY exige), licenças de terceiros, classificação etária. |

## 11. Próximos passos

1. ~~Diário (livro 3D com folhas que viram, escrita no próprio papel) e janela de conversa~~ **(feitos)**: `src/story/`, `src/ui/`.
2. ~~Sistema de inscrições~~ **(feito)**: `src/scene/inscription.ts` (cada palavra é um painel talhado, com sulco e cal desgastada; olhar manda os símbolos ao diário; lacuna lisa onde o jogador escreve com o giz). Falta o relevo por mapa de altura.
3. ~~Primeira sala~~ **(feita)**: Vestíbulo em 3 salas (`rooms/vestibulo.ts`), poço no teto e cena de acordar (§12).
4. Balões dos ecos (em glifos), se a decisão do §7.4 for aprovada.
5. Menu inicial + salvar + qualidade gráfica.

### Mapa: carimbos e segredos
- O mapa aceita **carimbos**: só de símbolos que o jogador já avistou (vêm de `diary.order`). Uma ferramenta no rodapé, toque simples, funciona no celular.
- Futuro: segredos opcionais como nos Metroidvanias; o jogo pode ser terminado sem eles.

## 12. Abertura, cenas e progressão visual (implementado)

**Abertura (só na 1ª vez, `scene.ts`):** preto, um baque; a vista volta devagar com o personagem **deitado** (câmera baixa e
torta); dois pensamentos; ele **levanta**; a câmera sobe até o **poço de luz** no teto; o Boato fala em glifos
(VOCÊ · CONDENADO · BOATO, sem tradução); último pensamento; olhos descem e o jogo começa. O poço
(buraco redondo, tubo de tijolo até uma luz distante, coluna de luz e mancha no chão) é o mesmo lugar por onde o jogador chega ao veredito no final.

**Cenas curtas** usam `ctx.freeze`, `ctx.lookAt` e `ctx.say`: a câmera vira sozinha, o jogador fica parado. **Dado queimando** (acender com o Fogo): ≤ 1,5 s, câmera parada,
o dado esquenta, escurece e vira brasa, e renasce na mão; qualquer toque/tecla pula o resto.

**Marcos (`src/story/progress.ts`)**: `fogo` (1º braseiro), `dois`, `tres`, `escrivao`, `selo`, `brasas`. Cada marco sobe um **estágio** da Casa (0–6). O estágio muda:
- a **luz**: o ambiente esquenta e clareia (até ~22%), a névoa recua e perde a cor fria;
- a **escrita**: a cal das inscrições passa a brilhar (de um mínimo legível até forte), de modo que a Casa responde a quem aprende a ler;
- as **faces do dado**: só o Fogo no começo; Peso e Ricochete com `escrivao`.

**Progressão do cenário (um clima por capítulo, em ordem):**
| Capítulo | Salas | Clima |
|---|---|---|
| Fogo | 1–3 Vestíbulo | `ruin`: pedra cinza, sem cor, poeira, rachaduras, entulho; só a luz do poço e os braseiros |
| Escrita | 4 A Entrada | `crypt`: tijolo mais vivo, tapete e estandartes, tochas; o Escrivão |
| Umidade | 5 O Selo | `moss`: pedra esverdeada e úmida |
| Brasas | 6 O Salão | `ember`: arenito de brasa, sala redonda |
| Altura | 7 O Mirante | `frost`: azul frio, dois níveis |
| (a fazer) | veredito | mármore claro e limpo, a mesma luz do poço (por cima) |
Como o mundo é conectado, voltar a uma sala antiga a mostra mais viva (mais luz e cal brilhando) do que na primeira vez.

## 13. Ritmo e duração (proposta; **[DECIDIR]** os números)
Meta: **algumas horas de jogo (4 a 6 h)**, não 20 minutos. Um jogo de puzzle depende de o jogador **aprender**, então as
mecânicas chegam devagar e cada uma é explorada a fundo antes da próxima.
- **O capítulo 1 é só o Fogo** (`progress.ts`; mudado a pedido do Pedro, §77). Antes o dado começava com Fogo e Peso. Agora o Peso fica
  selado até o fim do capítulo: o dado entra no altar do Tribunal e volta com ele. A 3ª face (Eco, no lugar de Ricochete) só chega bem depois.
  A face Ricochete está selada até lá (a gema escondida da Sala 4 espera por ela).
- **Meta de tamanho:** ~40 salas em 3 andares (o mapa de teste). Com só Fogo e Peso: o **1º andar inteiro** (~15 a 18 salas);
  Eco abre o 2º andar; Troca, Deslizar e Atravessar ficam para o 3º, um capítulo cada.
- **Como variar com só duas faces** (ideias): contar braseiros e pesos (números); chamas que se apagam (tempo) e várias
  placas ao mesmo tempo; fogo queimando cordas; peso quebrando piso rachado; dois níveis e rampas (altura); salas redondas
  com ordem; giz em lacunas (escrever o número, a palavra), selos e lousas; frases cujo verbo muda a regra da sala
  (ACENDER, PESAR, CONTAR, IGUAL...); portas que pedem a soma ou a diferença; voltar a salas antigas com a língua nova.
- **Língua em paralelo:** cada capítulo ensina umas poucas palavras de puzzle; as de história ficam opcionais.

## 14. O Escrivão (implementado, `src/scene/scribe.ts`)
Criatura **encapuzada e decrépita**, de rosto coberto (só o vazio preto sob o capuz), corcunda, mãos ossudas, barra do manto
esfarrapada. Feito à mão com formas simples (nada de modelo 3D importado: o jogo todo é procedural e isso mantém o estilo e o
tamanho). Aparece como névoa na Sala 4, anda junto da escrita, escreve com um toco de giz, vira o capuz para o jogador na pergunta e some.

## 15. Abertura revista: sem nada nas mãos (implementado)
O personagem acorda **sem dado e sem giz**. Ordem de descoberta:
1. **O dado** (Sala 1): a porta está trancada ("E · Tentar abrir"); o dado caído no entulho brilha, "fala" em glifos e voa até a mão. Só então há o que acender.
2. **O giz** (Sala 4): o Escrivão, ao ir embora, deixa cair o giz. Até lá o jogador só **lê**; o 1º puzzle com o giz é a Sala 5 (A Lacuna).
3. **Interação genérica** (`Room.interactables`, `ctx.have/giveDie/giveChalk`): prompt na tela, E / AGIR / toque. Os botões do celular só aparecem quando há o que usar.
4. **Dado falante** (`story/chatter.ts`, `ui/BoatoBubble.tsx`): balão pequeno com 2–4 símbolos, raro (a cada 45–90 s), nunca durante conversa/diário; reage a queimar, placa, porta e salas novas, e reclama se o jogador fica parado. Os símbolos que ele diz vão para o diário.
5. **Tamanhos de sala variam** no começo: O Poço 6,8×11 m (teto 3,2), O Vestíbulo 9,4×17 (3,9, colunas), Os Quatro 7,4×13,5, A Lacuna 6,6×10 (teto 3,0).

## 16. Construtor de salas de fogo (implementado: `rooms/fire.ts`, `rooms/fireRooms.ts`)
Uma sala de braseiros é uma **descrição** (`FireSpec`): tamanho, tema, braseiros (posição, símbolo no pedestal, se já começa aceso), colunas, a
**regra** e a frase na parede. O construtor monta o resto. Regras prontas: `exact` (exatamente N acesos; com mais, a Casa apaga tudo), `order`
(acender na ordem certa; fora de ordem apaga tudo) e `together` (todos acesos ao mesmo tempo; os braseiros têm `burn` = segundos de duração e `scale` = tamanho; ao acontecer, a porta abre para sempre). Outras (corda a queimar, várias portas) entram como novas regras, uma de cada vez. Cronômetros de puzzle usam `ctx.paused()` para esperar durante cenas, conversas e o diário.
- **Uma sala por vez, bem pensada** (regra do projeto): cada sala ensina UMA ideia e está descrita em `PUZZLES.md` com o que ensina.
- Salas especiais (poço, lacuna, selo, cenas do Escrivão) continuam como módulos à mão.
- **Numeração e mapa automáticos:** as salas são numeradas pela posição na lista (`Sala N ·`), e o mapa do diário é gerado dessas salas
  (`layoutWorld`: 6 por fileira, 3 fileiras por andar = 18 por andar, escadas entre andares). Para inserir uma sala basta pôr na lista.
- **Plano de ritmo** (aprovado): ~50 a 60 salas, ~6 h; só Fogo nas primeiras ~16 salas, Peso na ~17, giz pouco depois (~28), a 3ª face (Eco) no capítulo 3.
  O Escrivão aparece de longe 3 a 4 vezes (cedo, no meio, no fim do cap. 1) e só no começo do cap. 2 de perto, deixando o giz.
  (Substituído pelo §84: o Peso chega no fim do capítulo 1 e o giz, com o Escrivão de perto, no MEIO do capítulo 2.)

## 17. Régua de dificuldade (corrigida) e curva do capítulo 1
> **Substituída pela régua nova (§158, `docs/DIFICULDADE.md`, 06/12):** esta tabela media passos de dedução e camadas, mas não a obviedade, a
> ideia, a sorte nem as ajudas; e a curva dela recomeçava a cada capítulo. Valem agora as leis da sorte ínfima (com números), nenhuma dica de
> mecânica e o erro que reseta a sala, e as faixas 2 a 4. Os números de 1 a 10 deixam de ser usados.

Aprendido com o feedback: o que eu chamava de "4 de 10" era **nível 1 ou 2**. Em um jogo de puzzle, qualquer pessoa resolve um nível 1.
Se for fácil demais por muito tempo o jogador perde a vontade; se for difícil cedo ele não entende o jogo. A régua:
| Nível | O que é |
|---|---|
| **1** | uma regra, resposta à vista (ensina) |
| **2** | uma regra mais um detalhe não óbvio; dá para vencer por tentativa |
| **3** | **duas regras juntas** e é preciso **deduzir** (pistas, contagens, eliminar possibilidades); ~3 a 5 min |
| **4 a 5** | três camadas, informação espalhada por salas, planejar antes de agir |
| **6 a 7** | lembrar de salas antigas, várias portas, a primeira impressão engana |
| **8 a 10** | fim de jogo: combinações de tudo, segredos |

**Curva planejada para o capítulo 1 (só Fogo, ~16 salas):** salas 1 a 5 = nível 1 a 2 (ensinam); 6 a 9 = **nível 3**; 10 a 13 = **nível 4**; 14 a 16 = **nível 5** (as últimas antes do Peso).
Cada sala nova **soma** uma camada ao que o jogador já domina (ordem, contagem, tempo, tamanho, confirmação), nunca só repete.
**Paleta de mecânicas de Fogo** para misturar: contagem exata, ordem explícita, **ordem secreta com confirmação** (implementada), tempo e duração por tamanho (implementada),
fogo que **corre por canaletas** de um braseiro a outro, braseiros **ligados** (acender um acende um gêmeo longe, depois de um tempo), luz que **revela** inscrições escondidas,
número vindo de outra sala, cordas e madeira para queimar, várias portas decididas pela sequência (hubs), e frases com palavras que mudam a regra (NÃO, TODOS, MENOS, DEPOIS).
**Regra de ouro:** se a sala puder ser vencida sem pensar, ela ainda é nível 1.

## 18. O que é "dedução" neste jogo (lição do nível 10)
Feedback do autor: **tentativa e erro com um contador (tipo Mastermind) não é dedução**. Dedução é chegar à resposta **só raciocinando**, a partir de **pistas visíveis** que se leem.
Como o jogo é sobre a **escrita**, as pistas são **frases da língua** (e o que se vê: tamanhos, números, molduras). Princípios para os puzzles daqui para frente:
- Toda sala de nível 3 ou mais tem **frases para ler e interpretar**, não só uma ordem de fogo para achar.
- **Solução única, provada por busca** (`tools/verify_*.mjs`), e **nenhuma pista descartável**.
- **Sem feedback que permita chutar** (nada de gema por passo): errar tem **custo** (os braseiros esfriam).
- Misturar **canais**: o que se lê (frases e marcas CONFIRMADO/BOATO) com o que se vê (tamanho, número no pedestal).
- O **diário** é parte do puzzle: o jogador copia e risca hipóteses. Os puzzles mais difíceis esperam isso.
- **A Sala 6 (A Confirmação) é um Mastermind**: fica como um puzzle de nível 2 a 3 (ensina a ideia de eliminar), não como "dedução". O **Tribunal dos Rumores** (nível 10) é o modelo do que queremos.

## 19. Salas de várias ferramentas e o "puzzle de escrever" (proposta + a sala de teste)
- **Sala de teste `?lab=1` — A Placa que Julga** (implementada; `rooms/lab.ts`, regra `commit` e tablete `rub` em `rooms/fire.ts`): mostra as 3 ferramentas juntas. O Fogo
  monta o conjunto de chamas; o **Peso é o "enviar"** (a placa avalia e, se errado, abafa o fogo); o **giz LÊ**: esfregar num tablete liso faz a frase
  aparecer (o giz não só escreve). Lógica: condições SE/ENTÃO/E + marcas CONFIRMADO/BOATO + lei da contagem (nível ~6 a 7 só na lógica; o que a
  sala mostra é o cruzamento das ferramentas e a restrição do dado único).
- **Fileiras (regra → torção → reprise)**, uma sala de tutorial por palavra nova, como em The Witness. Aprovado pelo jogador.
- **Frases em parágrafo**: 3 a 4 linhas de frases, uma sob a outra, começando e terminando do mesmo jeito (o jogador aprende por repetição onde a frase começa/termina). Ver o
  "livro de pedra" (ordem de leitura fixa) pendente.
- **Puzzle de escrever SEM giz** (ideia do jogador): os braseiros acendem e apagam sozinhos indicando uma ordem; o jogador monta a frase na parede **trocando blocos de
  glifos de lugar** (estilo quebra-cabeça de deslizar: selecionar um bloco e outro com E/AGIR), sem giz. Serve de tutorial de "escrever uma frase" antes do giz. Para não ser só
  memória, a sequência se repete em laço e a frase correta usa uma regra que o jogador já viu (ex.: números fora de ordem nos pedestais).
- **Opcionais em níveis** (fácil/médio → gema colecionável, diário ou atalho; difícil → história). Segredos ficam para depois.

### Regra de escrita nas paredes (decidida pelo jogador, implementada)
- **Texto em parágrafo**: frases completas, 3 a 4 linhas, uma embaixo da outra, alinhadas à esquerda, lidas **de cima para baixo**, dentro de uma moldura só
  (`FireTablet.lines` em `rooms/fire.ts`). Cada linha termina na sua marca (CONFIRMADO, BOATO...). Parágrafos podem ficar em paredes diferentes. O Tribunal e a sala de teste já usam isso.
- **Nível mínimo a partir da sala 6**: o jogo todo deve ser do nível do Tribunal / da Placa que Julga **para cima**; só as 5 primeiras salas são mais simples.
- **Parágrafos pequenos, em várias paredes** (decidido pelo jogador): 2 a 3 linhas por bloco; não juntar tudo num bloco só nem dar a volta na sala. As frases da sala não dependem da ordem entre blocos (cada linha é uma condição), então não é preciso numerar os blocos; frases que SÃO sequência ficam na mesma linha.
- **Toda frase termina numa marca**: as ordens das portas (salas 1 a 5, Tribunal, sala de teste) fecham com CONFIRMADO; as perguntas, com PERGUNTA. Falta o **ornamento de abertura** (decidir o símbolo).

## 20. Estrutura atual da lista de salas e o que fazer com ela
- **Lista de `BUILDERS` (scene.ts), hoje 12 salas**: 1 O Poço · 2 O Vestíbulo · 3 Os Quatro · 4 A Ordem · 5 A Chama Curta · 6 A Confirmação · 7 A Entrada (Escrivão; dá o giz) · 8 A Lacuna (giz) · 9 O Selo (giz) ·
  10 O Salão das Brasas (Fogo+Peso) · 11 O Mirante (Fogo+Peso) · 12 O Tribunal dos Rumores (nível 10; foi movido para o fim, posição provisória).
- **Fora da lista (reserva)**: `A Placa que Julga` (`?lab=1`, `rooms/lab.ts`): Fogo+Peso+giz juntos; guardada para o meio/fim do jogo, quando o jogador tiver as 3 ferramentas e o vocabulário (SE, ENTÃO, NÃO, E).
- **Descompasso com o plano de ferramentas**: as salas 7 a 11 são antigas e já usam giz e Peso logo depois da 6. O plano é Fogo até ~16, Peso ~17, giz ~28; elas devem sair do começo e voltar nos capítulos 2 e 3.
- **Tochas**: nas salas de fogo nunca há duas tochas na mesma parede a menos de 3,2 m (`wallTorch` em `fire.ts`); parágrafos ganham uma tocha em cada ponta e uma só entre dois vizinhos.
- **Salões com várias portas (ideia do jogador)**: o motor liga as salas em fila (eixo z), então um "hall de castelo" ramificado pede ou (a) **anexos dentro do mesmo módulo** (câmaras laterais atrás de portas, algumas abertas, outras trancadas) ou (b) um mundo em grafo (x, z por sala), que é refatoração grande. Começar por (a).

## 21. Curva do capítulo 1 refeita (decisão do jogador) e o "dado que acende escrita"
**Regra:** salas 1 a 4 ficam como estão (nível 1 a 2). **Da 5 em diante só sobe**: 4, 5, 6, 7... até o Tribunal (10). O jogo deve ser difícil. As salas antigas com Peso/giz (A Entrada, A Lacuna, O Selo, O Salão das Brasas, O Mirante) e o Mastermind (A Confirmação) saíram da lista (RESERVA em `PUZZLES.md`).
| # | Sala | Nível | Ideia |
|---|---|---|---|
| 5 | A Chama Curta | 4 | tempo com 4 braseiros em salão de 27 m: planejar duração e caminho |
| 6 | O Que a Casa Confirma | 5 | **acender frases CONFIRMADAS** (as de BOATO punem) → **pilares sobem do chão** → ordem por cadeia de ANTES/DEPOIS |
| 7 (a fazer) | | 6 | acender frases **na ordem** (`lock.ordered`) dada por números; os pilares têm tamanhos (tempo) |
| 8 (a fazer) | | 7 | ANTES/DEPOIS com GRANDE/PEQUENO e 5 pilares; boatos que contradizem só em parte |
| 9 (a fazer) | | 8 a 9 | duas paredes que se contradizem + a lei «N BOATO = VERDADE» em versão curta; frases que acendem e **apagam sozinhas** |
| ~16 | O Tribunal | 10 | (já existe; depois uma versão com 6 pilares) |
Entre elas: **salões com várias portas** (§20) e salas abertas para explorar, com símbolos nas paredes.
**Mecânica nova (implementada em `fire.ts`)**: `FireTablet.lit` faz as linhas de um parágrafo **acenderem quando o dado de Fogo as toca** (laranja, com chama ao lado); `FireLine.good` (modo conjunto) ou `FireLine.ord` + `lock.ordered` (modo ordem) dizem quais valem; errar apaga todas e a Casa recusa o fogo por `lock.penalty` s. `FireBrazier.hidden` esconde o pilar sob o chão até a trava ser resolvida (sobe em 2,2 s, com estrondo e legenda). Serve de **ensino** (o jogador aprende a ler a marca antes de precisar dela) e de **puzzle em dois passos** (liberar e depois resolver). Quando o dado só passa perto da frase, ela acende: arremessar ou posicionar junto da parede.
**Risco conhecido**: o passo 1 (escolher quais frases acender) pode ser vencido por tentativa e erro, porque errar só custa 4 s. Se ficar fácil, aumentar a pena (ex.: pilares que descem de novo) ou usar o modo ordenado.

## 22. Primeira aparição: o jogo se explica sozinho (decisão do jogador) — protótipo do rabisco
- **Regra**: toda coisa nova (mecânica, palavra, marca, ferramenta), na 1ª vez, aparece **sozinha**, **sem punição**, e **se explica pelo efeito** (o glifo brilha quando o significado acontece; a frase cresce uma palavra por sala; a casa "lê" a frase quando a porta abre). Palavras concretas ganham ajuda extra; as abstratas (ANTES, SE, NÃO, CONFIRMADO/BOATO) se explicam por contraste e por demonstração.
- **O dado traduz o glifo** (implementado; `sketch.ts`, `showSketch` em `scene.ts`): quando o jogador **olha uma palavra que tem desenho** por ~0,5 s (a menos de 4,6 m), a **face de CIMA do dado da mão** troca por um rabisco em pixel (traço à mão, claro, chamas em ocre) por ~5 s; o dado para de girar com o desenho de pé e as gemas brilham mais; ao acabar (ou ao trocar de face) volta ao normal. Com o **giz** na mão principal, o dado fica na mão esquerda e continua mostrando (testado). **A ajuda diminui**: no máximo 3 vezes por palavra (guardado no aparelho, chave `mdd-sketch-v1`) e uma vez por palavra da parede por visita. Hoje só existe o desenho de **BRASEIRO** (`SKETCH_WORDS`); novas palavras concretas entram aí. Dev: `__mdd.sketch('brasa')` força.
- **Transição e fala (implementado)**: linha do tempo de ~6 s: 0 a 0,4 s as gemas escurecem e o dado dá um impulso; 0,4 a 1,3 s o desenho **entra por dissolução pontilhada** (padrão de Bayer, no clima do dithering do jogo; `dieSketchBlend` em `textures.ts`); em ~1,3 s **o dado fala**: um balão com o **desenho e o glifo da palavra juntos** (o desenho primeiro, depois o glifo; o glifo vai ao diário); nos últimos 0,9 s o desenho se **desfaz do mesmo jeito**. Sem tradução em português e sem som (decisão do jogador). A fala de ensino é **sincera** (gemas firmes e quentes): mais adiante o **tremor das gemas** será o sinal de quando o dado mente. Dev: `__mdd.sketchAge(t)` congela a linha do tempo.
- A versão grande do rabisco (sulco escuro, hachuras, lascas; `draw` em `sketch.ts`) ficou guardada para uso futuro (parede ou diário), mas não aparece em lugar nenhum.
- Outras ideias guardadas: fio de luz do glifo até o objeto; retrato da cena salvo no diário; silhueta que faz a ação; som por palavra.

## 23. O dado vivo (protótipo implementado: `src/scene/dielife.ts`, integração em `scene.ts`)
O dado da mão **olha, reage, pisca e cochila** (tudo sutil: inclinação, pulinho, brilho das gemas; sem som).
- **Olhar**: ele se inclina para o que é interessante, nesta ordem: a **inscrição que o jogador encara** (1,6 s depois de desviar o olhar ele ainda olha) > o **braseiro à frente** (a menos de 7 m; pilares escondidos não contam) > a **porta** > nada (então **vagueia o olhar** a cada 2 a 6 s, e em ~30% das vezes **olha para o jogador**). Com o **Fogo selecionado**, ao ver um braseiro ele fica **ansioso**: inclina-se na direção dele e as gemas pulsam (dica visual de "isso eu acendo").
- **Reações a eventos** (`ctx.sfx` em `makeCtx`): acendeu = **recua** (susto quente); porta abriu = **empina e olha para o jogador**; erro = **treme** (gemas escurecem); placa = **baque**; chama apagou = **abatido** (cai um pouco, gemas fracas); peça/gema = **alegria** (pulo e balanço).
- **Vida própria**: respira, **pisca** (as gemas apagam por um instante) a cada 3 a 8 s, e com o jogador parado por ~40 s **cochila** (cabeça baixa, gemas fracas); acorda assustado ao se mexer.
- **Balão de fala centrado no dado**: o motor publica a posição do dado na tela (`--die-x`, `--die-y`) e o balão se centra nela, nas duas mãos.
- **Ainda não**: olhar para **personagens** (NPCs como o Escrivão: falta `Room.interest()` para a sala apontar o ponto), "pupila" (uma gema só brilhar mais, exige textura por gema), sons (chilreios), tremor das gemas como sinal de mentira. Dev: `__mdd.life('flinch'|'perk'|'joy'|'shake'|'thump'|'sad'|'sleep')`.

## 24. Uma palavra nova por sala; o glifo reage (decisão do jogador, implementado nas salas 1 a 6)
| Sala | Frase da porta | Palavra nova | Como o glifo reage |
|---|---|---|---|
| 1 O Poço | ACENDER | ACENDER | brilha em brasa quando o braseiro é aceso |
| 2 O Vestíbulo | ACENDER · DOIS | DOIS | o número **enche** conforme os braseiros acesos (dois = cheio) e fica forte com a porta aberta |
| 3 Os Quatro | ACENDER · TRÊS · BRASEIRO | TRÊS, BRASEIRO | idem; BRASEIRO **pisca** a cada braseiro aceso; olhar o glifo faz o dado mostrar o desenho |
| 4 A Ordem | ACENDER · DOIS · TRÊS · UM · BRASEIRO | UM + a ideia de ORDEM | cada número brilha **com o braseiro dele** (o rótulo do pedestal é o mesmo símbolo) |
| 5 A Chama Curta | ACENDER · QUATRO · BRASEIRO · TEMPO | QUATRO, TEMPO | TEMPO **pulsa** enquanto uma chama está acabando |
| 6 O Que a Casa Confirma | ACENDER · CONFIRMADO | CONFIRMADO (e BOATO, ANTES, DEPOIS nas frases) | CONFIRMADO brilha quando uma frase confirmada acende |
- Os glifos usam `Inscription.panels[i].fire` (0 a 1), que o `setGlow` já converte em laranja forte; salas do construtor (`fire.ts`) e do vestíbulo (`vestibulo.ts`) fazem isso por palavra (`glow(id, alvo)`).
- A **marca final** (CONFIRMADO) só fecha as frases a partir do Tribunal e da sala de teste; antes disso o jogador ainda não a conhece.
- Pendente: o **fio de luz** do glifo até o objeto, rabiscos para outras palavras concretas (chama, porta), e o mesmo tratamento para as palavras de salas futuras (cada sala nova = uma palavra nova + o glifo reagindo).

### O rosto de cada número, feito de TRAÇOS (implementado; `tracos()` / `dieRostoBlend` em `textures.ts`, `updateRostos` em `scene.ts`)
- O dado da mão gira devagar; **a face virada para o jogador (a de baixo, que ele vê de frente) vira um ROSTO** (dissolução pontilhada, ~0,2 s; brilho +70%) e volta a ser gemas ao girar para longe. A face de cima (a escolhida) continua mostrando o número em gemas.
- **Estilo (decisão do jogador: parecido com os glifos da língua)**: nada de desenho animado. O rosto é um glifo sério e abstrato: **olhos = pontos-losango que brilham na cor da face**, **testa = sobrancelhas**, **nariz** e **boca**, tudo em **linhas finas de ouro**, sem preenchimento nem contorno. O número da face aparece como **n pontinhos na testa**.
- **(mudou: §190, Pedro 12/12: o dado ganhou EXPRESSÕES, pintadas à mão, ligadas aos momentos do jogo; o que segue vale para o neutro.)**
- **Afeição NEUTRA e igual em todos os rostos (decisão do jogador)**: olhos na mesma altura, sobrancelhas retas, nariz reto, boca reta. O que muda de um número para outro é só a **cor dos olhos** (a cor da face) e os **pontinhos na testa**. Nada de expressão (nem sério demais, nem riso).
- As faces laterais podem aparecer deitadas (depende da face escolhida): `faceTurn` gira o conteúdo em múltiplos de 90° para o rosto ficar de pé; os rostos são refeitos quando a face escolhida muda. **Os olhos e as sobrancelhas olham em volta** (`DieLife.out.look` -> `tracos(..., look)` -> `dieRostoBlend.setLook`): os olhos se deslocam até 4 px na direção do alvo do dado (inscrição encarada, braseiro, porta ou o jogador), as sobrancelhas sobem com interesse e alegria e descem com cansaço, e os olhos **fecham no piscar e no cochilo** (um traço). A textura só é refeita quando o olhar muda um pixel.
- Ainda não: boca que se mexe junto com o balão. Dev: `__mdd.rostoSheet()` devolve uma prévia dos 6 rostos em PNG; `__mdd.freezeSpin(rad)` congela o giro.

## 25. Dicas visuais da mecânica "o dado acende frases" (implementado em `fire.ts`)
- **Soquete com brasa** (hoje uma **prateleirinha**, §53): no começo de cada frase acendível há um soquete de pedra com uma **brasa fraca pulsando**. É o símbolo fixo do jogo para "isto pode ser aceso". A brasa some quando a frase acende (ou quando os pilares sobem).
- **Rachaduras no chão** onde cada pilar vai subir: anel de pedra quebrada com **brasas nas frestas** pulsando. Ao liberar a trava elas se acendem forte enquanto o pilar sobe e depois ficam só as frestas. O jogador vê, antes de resolver, que há algo escondido.
- **A Casa lê a frase da porta**: quando a porta abre, as palavras da frase acendem uma a uma, da esquerda para a direita (salas do construtor e do vestíbulo). Ensina "escrita que acende = aprovação" e reforça a ordem de leitura.
- Verificado (números, `__mdd.glyphFire`): na Sala 4 acender o braseiro do DOIS acende ACENDER e o glifo DOIS; na Sala 5 acender um braseiro acende ACENDER, o número enche e TEMPO pulsa. A Sala 6 foi vista em imagem (soquetes, rachaduras e pilares subindo).

## 26. Mais palavras com desenho, fio de luz e ornamento de abertura (implementado)
- **Desenhos do dado para mais palavras** (`SKETCH_WORDS` em `scene.ts`, `sketch.ts`): ACENDER = **tocha com chama**, PORTA = **porta em arco com argola**, PLACA = **laje com seta de peso**, BRASEIRO = braseiro (já existia). Valem para qualquer sala onde a palavra apareça, no máx. 3 vezes por palavra.
- **Fio de luz: REMOVIDO** (o jogador não gostou; o brilho do glifo e o desenho do dado já bastam).
- **Ornamento de abertura** (`InscribeOpts.lead`): um **losango talhado com um ponto no meio** antes da 1ª palavra de cada frase de porta marca **onde a frase começa** (não é palavra do léxico). Junto com a marca final (a partir do Tribunal) fecha a convenção de leitura: ornamento -> palavras -> marca.
- Pendentes: o "livro de pedra" (ordem de leitura fixa no Tribunal), o Escrivão aparecendo de longe, o salão com várias portas e as salas de ensino.

## 27. O glifo do efeito nas faces do dado e a conversa do começo (implementado)
- **Marca da face = glifo do efeito** (decisão do jogador; `drawFaceMark` / `faceMarks` em `textures.ts`, `marksSig` em `scene.ts`): no lugar das gemas, cada face mostra o **glifo da palavra do seu efeito**, entalhado em ouro com sulco escuro: **3 Fogo = ACENDER**, **2 Peso = IGUAL/PESAR**, **1 Eco = DE NOVO** (era ECO; Pedro, 02/12, §147). As faces 4 (Troca), 5 (Deslizar) e 6 (Atravessar) ainda **não têm palavra definida**: ficam com uma **marca apagada** (losango de contorno). O glifo **só aparece quando a face está liberada E o jogador já viu a palavra** (diário); antes, a marca apagada. As texturas se refazem quando o diário muda. O **número** continua como `n` pontinhos na borda de baixo da face; o **rosto** (que usa as gemas como olhos) não muda.
- **O dado conversa ao ser pego (sala 1)**: depois da fala do jogador ("…E aquele braseiro, apagado…"), o dado diz em glifos, com o desenho do braseiro, **ACENDER BRASEIRO** (`ctx.dieSay`). Se o jogador demorar 50 s sem acender, ele repete.
- **Comemoração (1ª vez que o jogador acende)**: sem o medo de antes (a 1ª queimadura de todas não dispara a fala de medo); ~1,9 s depois (fim da cena do fogo) o dado pula e diz **VOCÊ ACENDER CONFIRMADO**, e uns 4 s depois **EU SENTIR ALEGRIA** (tudo em glifos; vai ao diário como avistado). Vale só na 1ª vez (estado `nudge` da sala 1).
- Pendente: palavras para Troca/Deslizar/Atravessar no léxico (hoje a língua as lista como capítulos, não como palavras de efeito); o glifo da face selecionada pode piscar quando o efeito é usado.
- **Atualização (§147, Pedro 01/12):** o mapa face → palavra mora em `story/faceglyph.ts` (1 hoje é o **Eco**, não mais Ricochete); a troca de face não mostra mais número nem nome: o glifo pintado na face acende com o efeito dela, e a página das faces do caderno vai de **?** para o glifo com a anotação do jogador.

## 28. Recomeçar o jogo do zero (substituído pelos espaços de jogo, §45)
*(Histórico: saiu com a interface de lançamento; hoje um jogo novo se começa em Novo jogo, num dos três espaços, e apagar um jogo é na tela de espaços.)* Botão **ⓘ** (canto) > **Recomeçar o jogo do zero** > confirmação ("Sim, apagar tudo e recomeçar"). Apaga **todas** as chaves `mdd-*` do aparelho (progresso, diário com símbolos, notas, mapa e carimbos, ajudas do dado já vistas), **menos a preferência de som** (`mdd-audio`), e recarrega a página sem parâmetros: o jogo recomeça com a **cena de acordar**, sem dado nem giz. Antes de apagar, desliga a gravação (`progress.noSave`, `diary.noSave`) para nada ser regravado. O botão "Jogar de novo" do fim da demonstração continua só reiniciando a sala 1.

## 29. A abertura revista: o dado cai do poço (implementado; os passos 1 a 3 foram substituídos pela §32: agora é o Escrivão quem joga o dado)
O dado **não está mais no chão ao acordar**. Sequência (tudo em glifos e bem curto):
1. **Porta trancada** ("E · Tentar abrir"): o jogador pensa "Trancada…" e, na hora, **um barulho lá em cima** (duas batidas no poço); a **câmera vira para o buraco** (jogador parado, `freeze`).
2. **O dado despenca** pelo poço (`ctx.dropDie`, física do dado), bate no chão e para; **a câmera o acompanha na queda** (do buraco até o chão). Marco `caiu` guardado: se o jogador recarregar, o dado já está no chão.
3. Depois de parar: pensamento "Caiu alguma coisa. Um dado… e ele brilha." e o dado fala (`EU CAIR`, `VOCÊ AJUDAR EU ?`). **O jogador toma o controle** enquanto o dado **pulsa e murmura** (`AJUDAR EU`, `VOCÊ VIR`, `EU ESPERAR`, a cada ~9 s).
4. **"Pegar o dado" (E/AGIR)**: o dado voa para a mão e vem para o **centro da tela, maior, de frente** (faixas de cinema, `ctx.dieCenter`, olhos do jogador sobem do chão; o rosto aparece) e **explica**, uma frase por vez: `VOCÊ CONDENADO BOATO` · `EU AJUDAR VOCÊ` · `ACENDER BRASEIRO` (+ desenho do braseiro). Depois volta para a mão e o jogador retoma o controle; a comemoração do 1º braseiro (§27) continua igual.
- Novos: `Ctx.dropDie`, `Ctx.dieCenter`, `ui.setBars` (faixas, `.bars` em `story.css`), flag `caiu`, `--die-up` (altura do balão do dado). **Som da queda** (`shaftRumble` e `shaftFall` em `audio.ts`, só gravações já existentes, mais graves e com muito eco): um estrondo surdo de tímpano, a porta de pedra pitchada para baixo, duas batidas e um arrastar quando o barulho começa; um assobio de ar e a pancada grave no chão quando o dado despenca. Pendente: um tremor do dado de lá de cima antes de cair.

### O rosto olha sem mexer o dado (implementado em `dielife.ts`/`textures.ts`)
Quando um **rosto está virado para o jogador** (`face` = max de `rostoP`, e sempre na cena do dado no centro), o **dado quase não se inclina nem anda** (movimento reduzido a ~10%): quem olha em volta são os **olhos e o rosto**. Os olhos passeiam mais depressa e mais longe (a cada ~1 a 3 s), as sobrancelhas sobem e descem, e **o nariz e a boca acompanham o olhar um pouco menos que os olhos** (o rosto "vira"). Sem rosto à vista, o dado continua a se inclinar como antes.

### Cena do dado no centro: de frente e olhando direto (implementado)
Na cena inicial (`ctx.dieCenter`), o dado **perde a inclinação** (`tiltNow` vai a zero), fica **exatamente no centro da tela** (x e y = 0, sem balanço) e gira até uma face lateral ficar **perfeitamente de frente** (o rosto aparece de pé, simétrico); o dado não se inclina nem ondula. O **olhar é fixo no jogador** durante toda a cena (alvo `player`, olhos centrados; ele só pisca). Fora da cena a inclinação e o olhar em volta voltam ao normal.

## 30. Regra de tela: nada se sobrepõe; o dado só fala por balão (implementado)
- **Nada se sobrepõe.** Enquanto alguém fala (caixa de conversa **ou** balão do dado) ou há cena (faixas de cinema), os outros elementos esperam ou somem (`speaking` em `App.tsx`): os avisos **AVISTADO** entram numa **fila** (os 3 mais recentes) e **aparecem só depois do fim da conversa**, um de cada vez; legendas ("3 · Fogo"), o "E · Pegar...", a dica de controles, o "Clique para jogar" e os botões de toque (nas cenas) ficam escondidos. A dica de controles só conta seus 9 s enquanto está à vista. Legenda e aviso também não aparecem juntos.
- **O dado fala SÓ por balão** (nunca pela caixa de conversa, que é do jogador/pensamentos e do Escrivão). `ctx.dieSay` funciona com o dado da mão e, antes de o jogador pegá-lo, com o **dado caído no chão** (o balão sai de cima dele, projetado na tela). Combina com o Boato: fala escondida, curta, em glifos.
- **O dado da mão gira mais devagar** (metade da velocidade de antes).
- **Dado arremessado ou posicionado NÃO fica na mão**: enquanto `dieState !== 'hand'` o dado do HUD fica invisível (só existe o dado no mundo); ao voltar (E/recolher) ele reaparece com o "pulinho". O balão de fala se ancora no dado do mundo nessa situação.
- **O balão fica mais tempo** (3,6 s depois do último símbolo, antes eram 2,6 s) e as falas em sequência são espaçadas pelo **tempo real de escrita** (`ctx.dieTalk` soma `lineMs` de cada frase + ~1,7 s de respiro; antes eram atrasos fixos). A explicação do dado ao ser pego e a fala da queda agora duram o quanto a escrita pedir (~30 s no total). Decisão do jogador: o dado está sempre na mão e o balão é fixo na tela (nunca depende de a câmera estar olhando para ele), então não há risco de o jogador "perder" a fala; **todas as falas do dado ficam no balão**, inclusive as essenciais.

## 31. A escrita aparece sendo escrita (implementado)
- **Texto sem tremer**: a parte ainda não escrita ocupa o lugar (`.ghost`, invisível), então a frase **não muda de lugar** na caixa; os parênteses são texto de verdade (o "(" surge com a primeira letra e o ")" só no fim). (Bug anterior: o parágrafo ganhava a classe `done`, que colidia com a classe da tela de fim de jogo e jogava o texto para o centro da tela.)
- **Glifos são ESCRITOS, com ordem de traçado** (`Glyph`/`WordGlyph` com `draw`, `gdraw`/`gdot` em `story.css`; tempos em `src/story/writing.ts`): os traços vêm **um depois do outro, nunca juntos**, cada um do começo ao fim, com a "mão" acelerando e desacelerando e uma pequena pausa (mão levantada) entre eles. Ordem: **moldura** (a caixa/colchete, de um canto ao outro) → **ligações** (na ordem dos dados do léxico, de a para b) → **pontos** (carimbados) → **anéis**. O tempo de cada traço é proporcional ao comprimento. Um símbolo leva `PART_MS = 950 ms`; palavras compostas escrevem uma parte depois da outra (`wordMs` = partes x 950 ms + 150). Na caixa de conversa e no balão do dado, **o próximo símbolo só começa quando o anterior terminou de ser escrito**; tocar para avançar pula a animação.
- **Som de escrita**: no lugar do "blip" artificial (um tom por letra), `scribble` em `audio.ts` toca **pedaços curtos e suaves de uma gravação de giz** (em ponto, altura e volume diferentes a cada vez): um risquinho a cada ~3 letras (sem espaços) e 3 risquinhos por símbolo que se forma.

## 32. Abertura: o Escrivão joga o dado do alto do poço (implementado)
Substitui os passos 1 a 3 da §29. É a **primeira aparição do Escrivão, de longe** (o plano previa 3 a 4 aparições de longe no capítulo 1). Ele entrega o Boato ao condenado: aliado ou não, fica ambíguo. Cena toda conduzida pelo motor (`startScribeDrop`/`updateScribeDrop` em `scene.ts`), com faixas de cinema do barulho até a volta da câmera:
1. **Porta trancada** ("E · Tentar abrir"): "Trancada. Empurro, puxo… nada se mexe." e um **barulho lá em cima** (`shaftRumble`).
2. **Desconfiado**: a cabeça dá um **tranco curto** na direção do barulho, **para** um instante e então **vira devagar** para o poço. Pensamento: "…Tem alguém aí?"
3. **Anda até um ponto FIXO** (não um número de passos): quase embaixo do furo, na beira da luz, do lado da porta (`autoWalk`, 1,6 m/s, freia no fim, com balanço e passos). Quem estava colado na porta anda mais, quem estava mais longe anda menos. Só desse ponto se enxerga o alto do poço.
4. **Olha para cima** devagar, com **zoom** (campo de visão 18°): lá no alto, num **parapeito de pedra** saindo da parede do poço, o **Escrivão** se debruça sobre o vazio, em **silhueta contra a luz do céu** (sem a névoa da sala; capuz, vazio do rosto e braço legíveis), segurando o dado.
5. **Ele fala** (caixa de conversa, placa ESCRIVÃO, em glifos): `VOCÊ · VIVER · ?` (você está vivo?), `EU · DAR · DADO`, `VOCÊ · LER` (a premissa do jogo, sem explicação).
6. **Ele solta o dado**, que **cai desde lá de cima** (velocidade-limite no poço, ~2 s de queda) e **a câmera o acompanha** até o chão (o zoom se desfaz conforme ele desce); ao sair pelo furo do teto o dado ganha um empurrão leve, **quica e rola** até ~2 m à frente do jogador. Enquanto isso o Escrivão **recua da borda e se desfaz**.
7. Com o dado parado, **o olhar volta lá para cima**: o Escrivão **não está mais lá**. Pensamento: "Sumiu."
8. **A câmera volta para a frente**, com o olhar um pouco baixo e o dado caído à vista; as faixas saem. O dado fala (`EU CAIR`, `VOCÊ AJUDAR EU ?`, balão) e **a cena fica TRAVADA** (`ctx.pin`): o jogador não anda nem olha em volta, só pode **pegar o dado** (E/AGIR, alcance 2,6 m). Daí em diante segue a §29, passo 4 (o dado vem ao centro da tela e explica).
- Novos: `Ctx.pin` (trava de cena que ainda permite interagir), `autoWalk` e `fovCine` no motor, `Scribe.hand`, parapeito no poço (`vestibulo.ts`), e o dado pode ficar acima do teto quando está dentro da coluna do poço (`clampDie`). Marco `caiu` guardado quando o dado para no chão: recarregando, o dado já está no chão e o jogador fica livre. Dev: `__mdd.opening()` mostra a fase da cena.

## 33. Abertura cinematográfica e o Escrivão vivo (implementado; refaz os passos 4 a 7 da §32)
**O Escrivão tem esqueleto** (`scribe.ts`, `animate(dt, t, pose)`): pés que pisam sob a barra, quadril que sobe/desce e balança, coluna corcunda que respira e se inclina, cabeça que segue um alvo e dá olhadas curtas, **dois brilhos fracos no fundo do capuz que piscam**, braços com cotovelo, punho e dedos que fecham/abrem. Poses: `walk` (m/s), `lean` (debruçar), `headYaw/headPitch`, `reach` (braço estendido), `back` (mão às costas, dentro do manto), `open` (soltar), `rest` (mão esquerda apoiada). Cada valor chega ao alvo com atraso (peso). A cena antiga (A Entrada) usa `update(t, arm)`, compatível.
**Lá fora** (`vestibulo.ts`, sala 1, `Room.wellTop`): no alto do poço há um **pátio em ruínas**: boca do poço de pedra com dois postes, trave, sarilho e corda; muretas quebradas, um pilar, pedras; torres escuras da Casa ao longe; **céu pálido de madrugada** (meia esfera, só a parte de cima, para nunca aparecer dentro das salas; cabe nos 40 m da câmera). De dentro, olhando pelo poço, vê-se esse céu com a trave e a corda em silhueta (vale também para a cena de acordar).
**Câmera de cinema** (`cineCam` no motor): solta do jogador; nos planos de fora o ar muda na hora (névoa pálida, mais luz ambiente e uma luz direcional fraca, `outsideAtmo`/`outdoor`), e volta ao ar da sala no corte de volta.
Sequência (depois de o jogador chegar embaixo do poço e olhar para cima, com zoom):
1. Ele vê só a luz, a trave e a corda. **CORTE para fora**: plano de lado, câmera baixa empurrando devagar; o Escrivão **vem andando** de trás da mureta, na direção da câmera (os brilhos do capuz à vista), para na borda, **apoia a mão esquerda** e **se debruça**, olhando para dentro do poço.
2. **CORTE para baixo** (olhar do jogador, zoom forte mirando o capuz): o capuz aparece na boca do poço contra o céu. Ele fala: `VOCÊ VIVER ?` · `EU DAR DADO` · `VOCÊ LER`.
3. **CORTE de lado**: ele se endireita um pouco, **leva a mão direita às costas, para dentro do manto, e volta com o dado** (antes ele não tinha nada na mão).
4. **Close na mão** (de cima e de lado): o braço estendido sobre o poço escuro, o dado na mão; um instante… e os **dedos se abrem**.
5. **A câmera desce POR BAIXO do dado** que cai: o dado em cima, girando, contra o círculo de céu, e as paredes do poço passando (dentro da coluna do poço).
6. Perto do teto da sala, **corte para o olhar do jogador**, que vê o dado bater no chão, quicar e rolar. Daí em diante como na §32 (olha para cima: ele sumiu; "Sumiu."; câmera para a frente; cena travada até pegar o dado).
- O Escrivão tem 1,3× o tamanho de antes (alto e curvado; o dado, de ~40 cm, cabe na mão dele). Dev: `__mdd.opening()` mostra a fase, se a câmera de cinema está ativa e onde está a mão dele.
- **O zoom só depois de olhar para cima** (pedido do Pedro): o olhar subia até a boca do poço e o zoom começava junto, então a câmera "dava
  zoom" ainda olhando para o chão. Agora o olhar sobe sem zoom e, já lá em cima, um zoom leve (44°, era 32°) empurra devagar para a luz, antes
  do corte para fora; o mesmo quando ele olha de novo e o Escrivão sumiu. **O dado caído** aparece com um zoom leve (42°; era 20°, mais de três
  vezes): ainda se vê o rosto dormindo, o acordar e o balão. Testado no PC e no celular (`__mdd.opening().fov`: o campo de visão fica no normal
  enquanto o olhar sobe).

## 34. Diário nítido e interface maior no PC (implementado)
- **O diário tem o próprio canvas**, em resolução cheia (até 2× a densidade da tela), por cima do jogo (`bookRenderer`/`bookScene` em `scene.ts`). As páginas continuam em pixel art (132×176 pixels, fonte 5×8), mas cada pixel do papel vira vários pixels de tela, nítidos: no canvas do jogo (~200 linhas, com pontilhado e paleta) as letras se desmanchavam. Cliques seguem pelo canvas do jogo (mesmo lugar e tamanho). Aberto, o livro ocupa quase a tela toda (escala 1,2). Enquanto o livro está fora, avisos, legendas e a dica de controles esperam.
- **Escala da interface** (`ui/scale.ts`, variável CSS `--ui`): 1 no celular (tela baixa, na horizontal) e até 2,1 em telas grandes. Multiplica os glifos da caixa de conversa (50 px × escala), a placa do falante, o balão do dado, os avisos "avistado", legendas, dica de controles e o texto dos pensamentos.

## 35. Ajustes da abertura, do Escrivão e do dado (implementado)
- **Fim da cena**: o dado caído fala (`EU CAIR` · `VOCÊ AJUDAR EU ?`) AINDA na cena (com as faixas); só quando ele termina a cena acaba e aparece "Pegar o dado". Enquanto o jogador não pega, ele murmura raramente (a cada 25 s), para o aviso não ficar sumindo.
- **Nada atravessa a mureta**: o Escrivão para a 1,95 m do centro do poço (a mureta tem 1,38 m de raio) e se debruça POR CIMA dela. Tira o dado das costas e o **ergue bem alto, na palma virada para cima, acima da cabeça e sobre a boca do poço**; para soltar, **inclina a mão para a frente e abre os dedos**: o dado cai lá de cima, guiado para o meio do poço (o teto da sala só existe na altura do teto). Nova pose `raise`.
- **A mão do Escrivão** (a parte mais bem feita dele, `buildHand` em `scribe.ts`): palma afinando para o punho, cristas dos metacarpos no dorso, quatro dedos de três falanges com um nó em cada junta, unhas escuras e pontudas, polegar opositor de três ossos, punho enfaixado com tiras de pano; mão grande (1,4×). Cada junta dobra (a ponta dobra mais) e, parada, os dedos tremem de leve, um de cada vez. Também ganhou: manto curto sobre os ombros, dobra do capuz sobre a testa, punhos esfiapados, bolsa de couro e corda com borla no cinto (que balança ao andar).
- **Névoa mística pixelada lá fora**: 18 manchas de névoa (sprites) com a transparência em pontilhado e pixels grandes, que giram devagar em volta do poço, sobem, descem e engrossam/afinam; nunca sobre a boca do poço (de baixo ele ainda aparece). O ar de fora é mais grosso (névoa de 3 a 21 m): ao longe tudo vira silhueta.
- **O dado na mão gira em passos**: fica 11 a 17 s com uma face lateral reta para o jogador e então vira devagar um quarto de volta; inclinação caiu de 0,8 para 0,42 rad (o rosto fica reto, ainda se vê um pouco da face de cima).
- **Rosto do dado mais detalhado** (mesma afeição neutra): pálpebras em amêndoa presas ao rosto e, dentro delas, a íris-losango da cor da face, com pupila e brilho, que se MOVE dentro das pálpebras; sobrancelhas em arco com serifa; ponte do nariz desde as sobrancelhas, base e narinas; marcas nas maçãs; boca com as pontas marcadas e queixo. A placa ganhou uma moldura interna entalhada (pontilhada) e cantoneiras douradas.
- **Glifos no iPhone**: a animação de escrita não usa mais `pathLength` (o Safari ignora em retângulos e círculos e os traços sumiam); cada traço anima pelo seu comprimento real.
- **Balão do dado: glifos sumindo e mudando de tamanho (corrigido)**: ao criar a escala do PC (`--ui`), o índice do laço que desenha os glifos ganhou o mesmo nome da escala (`k`), então cada glifo saía com tamanho 26 × posição: o 1º com tamanho ZERO (sumia), o 2º normal, o 3º dobrado... O mesmo erro existia na caixa de conversa (no celular uma regra de CSS fixava a altura e escondia o problema; no PC o 1º glifo de cada fala sumia). Além disso, duas fontes de fala disputavam o mesmo balão (a fala da história e a tradução por desenho, ao olhar uma inscrição): agora as falas da história (`dieSay`/`dieTalk`) têm prioridade (`talkUntil`) e o desenho aparece na face do dado sem falar por cima; comentários soltos também esperam.

## 36. O Escrivão vira um FANTASMA (implementado; substitui o corpo de esqueleto da §33/§35)
Decisão do jogador: o mundo não tem outro humano, e um corpo montado com membros ficava estranho e desconexo. Agora ele é **abstrato e fantasmagórico** (`scene/scribe.ts`, mesma interface `animate(dt, t, pose)`):
- **Um manto só**, do chão ao capuz, que se alarga e **se espalha pelo chão** em ondas e se **desfaz em névoa embaixo** (sem pernas, sem pés); transparência em **pontilhado** (`alphaHash`, com um degradê: a barra é quase névoa, o peito quase sólido). Os vértices ondulam a cada quadro (ondas descendo pelo pano) e o corpo **dobra como pano** ao se debruçar (`lean`).
- **Capa curta** em farrapos sobre os ombros; **capuz** com o vazio preto e os dois brilhos que piscam; olha em volta e para baixo.
- **Sem mãos**: duas **mangas longas e vazias**, de pano simulado (corda verlet de 7 pedaços presa no ombro), que pendem, balançam e **se esticam** (de 0,95 a 1,65 m) quando ele as ergue; a boca da manga é um sino com escuro dentro. **O dado flutua** um pouco além da boca da manga direita (sobe e desce de leve), como se o pano o sustentasse sem tocar.
- **Névoa na barra** (sprites pontilhados girando em volta) e **pó de giz** caindo do manto.
- **Na cena**: ele chega **deslizando** pela névoa, para a 2,35 m do centro (a barra espalhada nunca cruza a mureta), se debruça por cima dela (de baixo, o capuz aparece claramente na boca do poço), leva a manga ao peito e de lá sai o dado, **ergue a manga alto sobre o poço** (o dado fica bem acima do centro, ~2,7 m), a manga se abre e o dado cai. Close: a boca da manga com o dado flutuando, contra o céu.

## 37. O Escrivão pela folha de referência do Pedro (implementado; substitui o fantasma da §36)
Referência: folha de personagem (frente, lado e costas) que o Pedro mandou. Avaliada a ferramenta **img2threejs** (github.com/img2threejs/img2threejs): não é um conversor de imagem em 3D; é um método/skill para agentes reconstruírem a imagem **por código** com primitivas do Three.js, num ciclo "constrói → renderiza no mesmo ângulo da referência → compara lado a lado → corrige". Usamos esse ciclo (sem o pipeline completo de portões e scripts, pesado demais para um personagem): `preview-escrivao.html` (ferramenta de desenvolvimento, fora do build) mostra o Escrivão sozinho de frente, de lado e de costas, para comparar com a folha.
Como ele é (`scene/scribe.ts`, mesma interface `animate(dt, t, pose)`; texturas de pixel geradas por código):
- **Capuz** alto e pontudo, caindo para trás, **aberto na frente** (como pano: a volta do torno tem um vão de ~84°); a abertura em **arco ogival debruada de ouro**, só escuridão dentro e **dois olhos quadrados** que brilham e piscam; a abertura acompanha a inclinação do capuz.
- **Gola** grossa; **capa curta** terminando em **V** na frente, com barra dourada.
- **Túnica roxa** até o chão, com pregas, **abertura da frente debruada de ouro** mostrando a camada de baixo mais escura, **barra dourada em dentes rasgados** e a camada de baixo aparecendo.
- **Estola vermelha** na frente (da capa até abaixo do joelho) e nas costas (mais longa), ponta em V, com o **glifo dourado** (haste, travessas e losango vazado).
- **Cinto de corda** com nó e uma **chave dourada** pendurada (argola em losango).
- **Mangas em sino** com **duas faixas douradas**; **luvas escuras** grandes (a palma virada para a coxa, dedos curvados); **sapatos** escuros sob a barra.
- Esqueleto simples para animar: quadril (passos), tronco que inclina e respira, pescoço que se estica por cima do poço quando ele se debruça muito, braços com ombro/cotovelo/punho e dedos.
Na cena: ele chega andando (os brilhos do capuz à vista), para a 1,76 m do centro do poço, apoia a mão esquerda, se debruça e estica o pescoço: **de baixo, o capuz debruado de ouro e os dois olhos aparecem olhando para dentro do poço**; leva a mão ao manto e de lá tira o dado; **ergue o dado na palma, alto e à frente, sobre a boca do poço** (~2 m de altura, 0,9 m do centro); close: o dado em primeiro plano e o capuz dele embaixo, olhos acesos, olhando para cima; a mão se abre e o dado cai.

### §37, segunda passada: mais detalhe e mais perto da folha (implementado)
- **Sombreado facetado** (`facet` em `scribe.ts`): as faces são separadas e cada uma recebe um tom conforme a sua inclinação, gravado na cor dos vértices (uma luz fixa de cima, da frente-esquerda). É o que dá o aspecto de "planos" do desenho, com qualquer luz do jogo.
- **Capuz feito à mão, facetado** (não é mais um torno): o contorno da abertura é um **losango** (mais largo no meio), com a ponta de cima mais à frente que o queixo (a **aba**); os anéis seguintes abrem para fora e para trás (volume da cabeça, **pico atrás da aba**, nuca arredondada). Debrum dourado com espessura (uma faixa de frente e outra para dentro), um funil preto por dentro e os **dois olhos quadrados** com um halo suave em pixels.
- **Túnica em duas camadas**: o **casaco de fora**, aberto na frente em **V invertido** (a abertura cresce para baixo; `ringGeo` com `gap` por altura), com as duas bordas e a barra douradas e a barra recortada em dentes; e a **túnica de baixo**, pregueada em zigue-zague, até o chão, com a sua barra dourada.
- **Estola** em duas peças (a de cima presa ao tronco, a de baixo ao quadril, para não se projetar quando ele se debruça), **por baixo do cinto**; o glifo fica na peça de baixo, na frente e nas costas.
- **Cinto de corda em duas voltas**, nó e **chave dourada maior** do lado direito dele (como na folha), que balança.
- **Capa** em V na frente **e nas costas**, caindo um pouco sobre os braços; **gola em duas dobras**; **sobremangas** com debrum dourado sobre as mangas em sino de duas faixas.
- **Luvas com dedos separados**: punho, palma que afina, nós, quatro dedos de duas falanges com comprimentos diferentes (abrem em leque e dobram junta por junta) e polegar de duas falanges.
- `preview-escrivao.html` aceita `?cam=x,y,z,tx,ty,tz` (câmera de perto, para ver a mão ou o capuz) e `?pose={...}`.
- Na cena: como os braços novos são mais curtos, ele se inclina mais para erguer o dado sobre a boca do poço (0,83 m do centro, 1,45 m de altura); o close é por cima do capuz dele: a manga, a luva com o dado e o poço escuro embaixo.
- **Escala do dado na mão dele**: no mundo o dado tem 42 cm (o raio entra na física de todas as salas, então não muda). Na mão do Escrivão ele aparece com **22 cm** (`DIE_IN_HAND`), proporcional ao corpo; ao ser solto, sai da mão nesse tamanho e **cresce enquanto cai** até o tamanho do mundo ao passar pelo teto da sala (lido como perspectiva: ele vem na direção da câmera). Depois de parar no chão, tamanho normal.
- **Visto de baixo, ele aparece** (sem pescoço esticado: o Pedro achou estranho): a **boca do poço ficou mais larga** (raio 1,2 m; mureta de fora 1,63 m; postes e trave acompanham). Ele para **encostado na mureta** (`press`): abaixo de 0,85 m o pano da túnica, a estola e os sapatos se **achatam contra ela**, nunca a atravessam; ao se debruçar, o **quadril avança por cima dela** (a mureta é mais baixa que o quadril), como alguém que se debruça numa mureta de verdade. De baixo (zoom 10°): o capuz debruado de ouro com os olhos acesos, o ombro e a luva apoiada na borda, contra o círculo de céu.
- **O dado chega certo ao chão**: ao ser solto, a posição em que ele vai parar já é escolhida (a face do Fogo para cima, de frente para o jogador, `landQ`); nos últimos metros da queda o giro se acomoda nela, então ele não "se debate" no chão para virar.

## 38. Capítulo 1 refeito pela sessão de projeto de puzzles: escrever com fogo (implementado)
A sessão de projeto de puzzles (branch `claude/puzzles-design`) propôs o capítulo 1 inteiro em `PUZZLES_PROPOSTAS.md` (cópia trazida para cá, com os verificadores `tools/verify_lousa|fio|casa_escreve|pano|apelidos|verdade|constelacoes.mjs`). Entraram no jogo **as salas marcadas como feitas (✔)**: A Lousa, O Fio de Fogo, A Casa Escreve (+ C1), O Pano (+ C2), Os Apelidos e O Boato Verdadeiro. As salas atuais Os Quatro e A Ordem saíram para a reserva (as ideias delas estão nas novas 3 e 5); a Chama Curta e O Que a Casa Confirma viraram 6 e 7.
Ordem hoje: 1 O Poço · 2 O Vestíbulo · 3 **A Lousa** (2) · 4 **O Fio de Fogo** (3) · 5 **A Casa Escreve** (3) · 6 A Chama Curta (4) · 7 O Que a Casa Confirma (5) · 8 **O Pano** (5) · 9 **Os Apelidos** (6) · 10 **O Boato Verdadeiro** (6) · 11 O Tribunal (10, provisório). Faltam as salas sem detalhe da proposta (Ponte de Madeira, Sombra, Escuro, Lei Pequena, Fogo que Corre, Os Que Dizem o Mesmo, Memória da Casa).
**A ideia que amarra tudo:** os glifos são pontos numa grade 3×3 e **os números são as faces do dado**; então fogo em grade é **escrita**.
Peças novas do motor:
- `scene/firegrid.ts`: **FireGrid** (9 casas acesas + canaletas dirigidas; o fogo corre ~0,6 s por canaleta e a canaleta fica queimada; a Casa lê **pontos** = acesos e **linhas** = canaletas queimadas; número = só pontos, verbo = pontos e linhas); **lousa de parede** (`makeWallBoard`: 9 lampiões num quadro de pedra, ou pontinhos de bronze na porta, ou soquete frio; o dado de Fogo acende o lampião mirado; dá para posicionar o dado mirando a lousa); **canaleta no chão** com chevrons e o fogo correndo; **casa lisa** que copia ao vivo o desenho de uma lousa (`makeLivePanel`, usa a lacuna `null` de uma inscrição); **tocha acendível** que se apaga em ~40 s; **braseiro que sobe** de rachaduras **frias** (o sinal das constelações); **nicho da gema** (laje que desce; E/AGIR pega a gema; conta em `Room.bonus`).
- `rooms/shell.ts`: o casco de uma sala retangular escrita à mão (chão, paredes, porta, colunas, colisão) e o `shotGate` ("um arremesso, um toque": depois que o dado toca uma lousa, ele não acende outra coisa até voltar à mão).
- `rooms/fire.ts` ganhou: **panos** (`cloths`: tecido com as palavras bordadas e BOATO embaixo, sobre uma palavra talhada ou sobre pedra lisa; o Fogo queima de baixo para cima em ~2 s e mostra a pedra; voltam quando o jogador sai da sala), **frases já acesas** (`preLit`), **a Casa julga na frase da porta** (`lock.judge: 'door'`: acender/apagar frases não pune; tocar numa frase acesa a apaga), tábuas em qualquer altura (`y`), brilho de qualquer marca de pedestal (GRANDE) e de PEQUENO (o braseiro de menor `scale`), `torches: 'few'` (salas de constelação) e o gancho `extra` (peças a mais: lousa animada da Casa, tochas, frisos, nicho).
- O som do fogo que corre (`ctx.sfx('spread')`) não dispara a cena do dado queimando.
- As chamas dos braseiros nascem já com a textura (antes, uma chama acesa no mesmo quadro em que o braseiro era atualizado aparecia como um quadrado branco).
- `?intro=0` + `__mdd.goto(i)` levam direto a cada sala; ganchos de teste `__lousa()`, `__fio()`, `__fires['A Casa Escreve']()`.
Formas: A Lousa é pequena e baixa (grade de ferro na entrada, nicho alto com o 4º braseiro sobre o arco da entrada, dado de pedra meio enterrado); O Fio de Fogo tem **balcão a 3 m** (sobe-se pela escada da esquerda e desce-se pela da direita; as salas continuam com entrada e porta no chão, porque o motor liga as salas em fila no mesmo nível); A Casa Escreve é um salão de 9 colunas (um pouco fora do centro, para a lousa sobre a porta aparecer entre elas); O Pano é uma capela alta (7 m) com panos no alto e frisos no teto.
**Ficou de fora por ora:** o diário achado das câmaras secretas (a gema já vem; o texto fica para quando houver os diários de vocabulário), a fumaça e o pano-parede da Chama Curta (S3), o escuro fosforescente (S5) e o lema «DIZER IGUAL FAZER» (o segredo S10 do Fio de Fogo já funciona, mas só se entende com esse diário).

## 39. O rosto do dado mais vivo (implementado; completa a §23)
Pedido do Pedro: o rosto não precisa mostrar sentimentos, mas tem de **se mexer** e olhar em volta. Em `dielife.ts`, os olhos ganharam vida própria por cima do olhar do dado:
- **sacadas**: a cada 0,3–1,2 s o olho dá um saltinho em volta do ponto que olha (olho vivo nunca fica parado);
- **olhadelas**: a cada ~1,4–3,8 s ele olha de relance para outro lado (cima, lado, baixo) por 0,3–0,85 s e volta, **mesmo quando há algo interessante à frente**;
- o vaguear sem alvo ficou mais frequente e mais largo, às vezes com uma "segunda olhada" (um lado, logo o outro);
- os olhos andam numa **mola rápida** (andam depressa e param), o dado inteiro vira devagar; com o rosto à vista, ainda se inclina um pouco para onde olha (a cabeça acompanha os olhos);
- **piscar** a cada 2–6 s, às vezes duas vezes seguidas.
No desenho (`textures.ts`, `tracos`): a íris anda até 4 px para os lados dentro das pálpebras, e o rosto inteiro (pálpebras, nariz, boca, sobrancelhas) acompanha até 3 px para os lados e 2 px para cima e para baixo, então se vê o rosto "virar". Continua a mesma afeição neutra em todos os números.

## 40. O diário mais bonito (implementado; completa a §34)
- **Capa** (`src/book/bookart.ts`, maior que as outras texturas: 104×140): couro vinho com manchas, poros e arranhões, mais claro e gasto nas beiradas; vinco do lombo; **duas molduras gravadas a seco** (sulco escuro com o brilho do couro embaixo) e um fio de ouro pontilhado entre elas; **florões** dourados nos cantos; uma **placa afundada com os glifos de LEMBRAR** em ouro; o **emblema**: um sol de raios curtos, um anel e a **face CINCO do dado** em ouro com brilho; **cantoneiras de latão** com rebites nas pontas de fora.
- **No 3D** (`book3d.ts`): cantoneiras de latão de verdade (dobram sobre a beirada da capa), **lombada redonda** com nervuras e ouro (meia-cana atrás do dobra quando aberto; vira a lateral redonda que une as capas quando fechado), **cabeceado** listrado, **duas fitas marcadoras** (vermelha e verde) com a ponta em V, e uma **presilha** de couro com fivela de latão solta na beirada da capa de trás. As beiradas das folhas e o couro ganharam textura nova.
- **Páginas** (`pages.ts`): papel mais velho (fibras, manchas de umidade, pintas de mofo, beirada gasta e irregular, sombra do lombo suave); cada folha tem, ou não, uma **marca de uso** (anel de caneca, borrão de tinta com respingos, um dadinho ou uma chaminha rabiscados na margem), sempre fora do texto; **moldura** com filete pontilhado por dentro, **volutas nos cantos** e um losango no meio de cima e de baixo (também no mapa); títulos com **fio que afina nas pontas** e losango; número da página entre travessões.
- **Avesso da capa**: papel **vinho escuro e liso** com um padrão miúdo e apagado de losangos e pontinhos dourados (o marmorizado colorido ficou estranho e saiu), a dobra do couro por cima e a **etiqueta do dono** colada (DIÁRIO, o dado, "O que eu vi. O que eu acho.").
- **Lombada sem vão**: em vez de um cilindro solto, é uma faixa curva refeita a cada quadro, presa nas beiradas das duas capas (aberto, some atrás do dobra; fechado, é a lateral redonda). E a capa agora **gira pela frente** ao abrir, como num livro de verdade (antes passava por trás). O avesso da lombada (que aparece no vão quando a capa está em pé) é couro escuro e liso.
- **Nada passa por dentro de nada**: `tools/check_book_overlap.mjs` gira a capa de fechado a aberto (200 passos) e confere que nenhum ponto da capa, do miolo ou da lombada entra em outra peça, e que a folha que vira nunca desce para dentro das páginas de baixo. (Ela descia: no começo da virada a ponta da folha afundava no papel; o ângulo de cada faixa da folha agora fica entre 0 e 180°.)
- **Índice** com ícones desenhados à pena (triângulo, dado, pergaminho, mapa com X, pena); **símbolos** em cartõezinhos colados (com sombra); **faces** viram **dadinhos com os pontos** (selada = tracejado com "?").

## 41. Segunda leva da sessão de projeto de puzzles: o caderno achado, a Chama Curta com pavio, a Confirma em duas partes e o 1º respiro (implementado)
Trazido da branch `claude/puzzles-design` (`PUZZLES_PROPOSTAS.md` atualizado; verificadores novos `tools/verify_chama_curta.mjs`, `verify_confirma.mjs`, `verify_vocabulario.mjs`, `verify_ponte.mjs`). Ordem do capítulo hoje: 1 O Poço · 2 O Vestíbulo (+ o caderno) · 3 A Lousa · 4 O Fio de Fogo · **5 Os Nichos e a Cisterna (respiro R1)** · 6 A Casa Escreve · **7 A Chama Curta (nova)** · **8 O Que a Casa Confirma (nova)** · 9 O Pano · 10 Os Apelidos · 11 O Boato Verdadeiro · 12 O Tribunal.
- **O caderno achado (sala 2).** (mudou: §183) O jogador começa **sem diário**: o botão some e os avisos "avistado" não aparecem, mas os símbolos vistos ficam guardados em silêncio. No Vestíbulo, um caderno caído (desde o pedido do Pedro: exposto, no meio do chão do primeiro tramo, logo depois da entrada, e já dá para pegá-lo; antes ficava no escuro ao pé da coluna esquerda e só aparecia com o 1º braseiro aceso). Se o jogador passa direto para dentro do salão ou acende um braseiro sem pegá-lo, o dado olha para ele e fala («VOCÊ VER LIVRO», «VOCÊ PEGAR LIVRO», com rabiscos novos de livro e de mão pegando em `sketch.ts`); "E · Pegar o caderno"; o dado diz «VOCÊ ESCREVER LIVRO», «VOCÊ ABRIR LIVRO»; **o botão do diário aparece pela 1ª vez pulsando em dourado e a tela escurece** (`ui.bookCall`, `.book-call`); se o jogador demora 8 s, o dado repete. Ao abrir, **modo guiado** (`ui.guided`): o livro vira sozinho até BRASEIRO, o campo de anotação pisca e o livro **não fecha antes de o jogador escrever alguma coisa** (o diário não corrige); fechando, o dado diz «EU SENTIR ALEGRIA». A porta da sala 2 só abre depois de pegar o caderno. Marco novo `caderno` (quem já tinha passado da sala 2 em jogos salvos antigos ganha o caderno sozinho). `?demo` e `?lab` continuam com o diário.
- **O caderno é DELA** ("a que veio antes", `story/herpages.ts`): as **anotações dela** em tinta **sépia**, que o jogador não apaga (ACENDER: "acho que é acender"; BRASEIRO: um "?" e um braseiro torto desenhado); **desgaste** em cada folha (só visual e nunca parecido com glifo: borda chamuscada, canto dobrado, fuligem, dedo sujo, rabiscos a lápis de espiral, onda, pedra, mão, uma "palavra" riscada); a seção **"Páginas dela"** (no índice): a última página que ela escreveu (para no meio da frase) e, depois, as **folhas arrancadas**: enquanto não são achadas, são buracos (só o toco rasgado junto do lombo); achadas, voltam presas com fita. Três estão no jogo: p1 (nicho dos dados, R1), p2 (câmara lateral do pátio, R1), p3 (junto da grade da Confirma).
- **A Chama Curta nova** (`rooms/chamaCurta.ts`): antecâmara com portão de grade que só fica aberto enquanto a chama pequena arde; a galeria com grande/médio/dois mínimos; **dois labirintos talhados** no chão (`makeFuse` em `firegrid.ts`: uma canaleta longa e enrolada com chevrons, por onde a brasa anda visível). O do médio é o **pavio** (6,5 s até o mínimo do fundo); o do grande corre ao contrário. Substitui `FIRE_TEMPO` (fica em `fireRooms.ts`, fora da lista).
- **O Que a Casa Confirma em duas partes** (`FIRE_CONFIRMA` em `rooms/chapter1.ts`): uma lousa sob «ACENDER QUATRO CONFIRMADO» e «ACENDER TRÊS BOATO» (QUATRO abre a grade e acende CONFIRMADO; TRÊS apaga a lousa e faz BOATO piscar), uma folha dela junto da grade, e depois 5 frases (3 confirmadas) e 4 pilares: 2, 4, 1, 3. Substitui `FIRE_FRASES`.
- **O 1º respiro (R1)** (`rooms/respiro1.ts`): o corredor é feito de **células de 2 m** (paredes, chão, teto e colisão saem sozinhos da lista de células), com nichos e velas, «ACENDER BRASEIRO» sobre os nichos (uma com a pedra caída), os dados talhados 1-2-3-(vazio)-5 e a lousa do QUATRO, o mural ANTES · AGORA · DEPOIS, a janela de grade com o **Escrivão passando ao longe** (o mesmo modelo da abertura), a tapeçaria-semente; o **pátio** com teto a 10 m e o buraco de luz, as galerias nos dois lados (rampas no sul), a câmara lateral no alto, o relevo «CONTÁVEIS ACENDER BRASEIRO» e a **cisterna** com o puzzle do reflexo (cada braseiro aceso aparece espelhado na água). Sem trava na porta.
- **Ficou de fora:** queimar a tapeçaria-semente (depois da sala do Pano), o **atalho** de volta para o balcão da sala 4 (o mundo ainda é uma fila; a volta é pelo próprio corredor), as folhas p4 a p7 (buracos no caderno, ainda sem lugar no jogo) e o "contexto no diário" (§2c: guardar a frase inteira onde cada glifo apareceu).

## 42. Terceira leva da sessão de projeto de puzzles: as perguntas do dado, a Ponte de Madeira, os Banhos Secos e duas revisões (implementado)

Fonte: `PUZZLES_PROPOSTAS.md` (branch `claude/puzzles-design`) §2e, §2b (R2) e §5 (salas 8, 9 e 10). Soluções em `PUZZLES.md`.

**As perguntas do dado** (`src/story/quiz.ts`, `src/ui/QuizPanel.tsx`, `quizTick` em `scene.ts`):
- Para que serve: confirmar, de tempos em tempos, se o jogador entendeu uma palavra. É o único lugar do jogo onde alguém diz se ele acertou (o diário continua sem corrigir).
- A cena: o dado **treme** na mão (~1 s; as gemas piscam; quem anda é freado devagar), **vem grande ao centro** (a cena de cinema do dado, com faixas), o **glifo** aparece ao lado dele, escrito traço a traço, e o balão pergunta «VOCÊ SABER ?» (fica à vista até a resposta: `chatter.say(..., hold)`). Embaixo, **5 opções** em português: 4 significados embaralhados e "não sei" (toque/clique ou teclas 1 a 5; o mouse é solto como no diário).
- Certo: o dado pula e balança, e a marca **CONFIRMADO** aparece no lugar do glifo, brilhando. Errado: abaixa a cabeça, sem glifo e sem punição. "Não sei": «EU ESPERAR».
- A escolha é **acrescentada** à anotação do glifo no diário (numa linha nova, nunca apagando); "não sei" não escreve nada.
- Uma pergunta que não foi acertada **só volta depois de o jogador LER a palavra de novo** numa inscrição (gancho em `readInscriptions`), em qualquer momento calmo, no máximo 3 vezes. Guardado em `mdd-quiz-v1`.
- Quando: só com o caderno, o dado na mão, nada na tela, pés no chão; no **corredor depois de uma sala** (`when.at = 'after'`) ou na **chegada a uma área livre** (`Room.calm(x, z)`). E só se o glifo já foi avistado.
- As 10 do capítulo 1 estão em `QUIZ`. Oito têm lugar no jogo de hoje (a 5ª e a 8ª, que a proposta põe na Biblioteca e na Galeria dos Condenados, ficam por enquanto no corredor depois do Pano e do Boato Verdadeiro); a 9ª e a 10ª esperam a Escadaria e a sala 17.
- **Apontar e fazer** (`src/scene/pointask.ts`), mais leve, sem tela cheia: numa área livre, o dado se inclina para uma frase, a lê (o balão repete) e pergunta «X ONDE ?». O jogador mira na coisa e aperta E/AGIR (`ctx.aim()`). Errou: o dado treme; na 2ª vez ele **se inclina para a coisa certa** (`ctx.dieLook`). Depois pode pedir para FAZER («VOCÊ ACENDER BRASEIRO ?») e comemora quando o jogador faz. Hoje: «BRASEIRO ONDE ?» no pátio da cisterna e «DADO ONDE ?» nos Banhos Secos. Ensina ONDE e a marca PERGUNTA.

**Salas em alturas diferentes** (motor): `Room.entranceY` (a entrada fica acima do chão da sala) e `Room.exitDy` (a porta de saída fica noutro nível); a sala seguinte começa no nível da porta. `groundY(x, z, pés)` recebe os pés do jogador, para salas com pisos um por cima do outro. `makeBrazier` e `makeRiser` aceitam uma altura de base; `makeTorch` pode ficar de pé; `FireGrid.cut` corta uma canaleta; `makeCloth` (pano solto que queima); `wedge` (prismas inclinados: rampas, corrimãos).

**A Ponte de Madeira** (`rooms/ponte.ts`, nível 6, com a constelação C3): o **fosso**. Entra-se pela boca, lá em cima; uma rampa em espiral (uma volta, 8 m) desce até 9 braseiros em grade. Uma canaleta passa por baixo de uma calha de madeira que leva outra por cima: o fogo de baixo queima a madeira e corta o caminho de cima, então **a ordem das ignições muda o desenho**. Os gradis são vazados de propósito: o jogador vê a grade de vários ângulos enquanto desce. C3 é a constelação de perspectiva: a pista é o que FALTA no desenho resolvido (os quatro cantos).

**Os Banhos Secos** (`rooms/respiro2.ts`, o 2º respiro): salão mais baixo que a entrada, escadaria larga, três piscinas vazias em profundidades diferentes, fonte seca, câmaras de banho. Sem trava. Estelas com relevo, um puzzle opcional de reprise das marcas (exatamente DOIS), a folha nº 3 dela e a semente do estandarte (pano queima).

**Revisões:** a sala do Pano ganhou a **demonstração na entrada** (o trapo que pega fogo sozinho e mostra BRASEIRO talhado: epifania guiada, sem punição); Os Apelidos virou **rotunda** (`rooms/apelidos.ts`; o GRANDE no centro, os outros em cruz, as frases em placas na parede curva), com a mesma regra e a mesma solução. A versão retangular (`FIRE_APELIDOS`) fica em reserva.

**O que NÃO entrou e por quê:** os atalhos dos respiros (o mundo ainda é uma fila de salas); a câmara secreta atrás do estandarte é um nicho, não uma sala; o "fazer" da Sala de Aula e os "apontar" do Museu dos Nomes dependem da Biblioteca, que não existe.

## 43. Acabamento dos gráficos: alvenaria sem esticar, escadas de verdade, luz que define as formas (implementado; o desenho das salas não mudou)

Pedido do Pedro: melhorar texturas, gráficos e a definição dos elementos 3D **sem alterar o design** (o exemplo era a escada da sala 4, com
a "parede estranha"). Nada de posição, tamanho, regra ou caminho mudou; só como as coisas são desenhadas.
- **O defeito principal:** toda caixa (`kit.box`) mostrava a textura INTEIRA em cada face, então um pilar de 7 m tinha tijolos de 2 m, um
  degrau tinha tijolos de 3 cm e o balcão da sala 4 era uma mancha esticada. Agora `kit.box` dá UV **em metros** (1 ladrilho = 1,2 m, a
  partir da posição na sala) sempre que o material repete sem escala própria (`worldBoxUV`); os pilares de todas as salas passaram a usar
  esse material. Caixas vizinhas continuam o mesmo aparelho de tijolos.
- **Texturas de alvenaria com o dobro de detalhe** (64 px por ladrilho em vez de 32; `textures.ts`): cada tijolo tem quina iluminada em cima
  e sombra embaixo, face levemente abaulada, grão, poros, cantos lascados, rachaduras e manchas de umidade contínuas entre tijolos; a
  argamassa tem areia. O piso tem lajes com quinas gastas, meio pisoteado e rachaduras. De longe o mipmap as reduz e o visual é o mesmo.
- **Pedra lavrada** (`slabTexture`, `kit.slab`): lajes lisas e mais claras para pisos de degrau, capas de mureta, cornijas e peitoris; é ela
  que faz uma escada "se ler" de longe.
- **Escadas** (`shell.ts`: `stairs` e `slopedWall`): cada degrau é um bloco de alvenaria com um piso de pedra lavrada saliente na frente; a
  mureta acompanha a inclinação e tem capa (antes era uma caixa reta do chão até acima do balcão, a tal parede estranha). Usadas na sala 4
  (com pilastras de arremate e cornija na borda do balcão, que agora tem piso por cima e alvenaria nos lados), no pátio da cisterna e na
  escadaria dos Banhos Secos.
- **Regra do pé da escada:** o 1º degrau fica a **2 m ou mais** de qualquer parede, virado para um espaço livre, e nada (pilastra, braseiro,
  tocha) estreita o caminho até ele. Duas escadas quebravam a regra e foram refeitas: a da **sala 4** começava a 0,8 m da parede da entrada,
  com a pilastra deixando uns 5 cm de folga, e agora sobe **encostada na frente do balcão** (`stairsX`, 1,9 m de largura), do meio da sala para
  a esquerda, até um patamar no canto; as das **galerias do pátio da cisterna** começavam a 0,5 m da parede do fundo, com o braseiro do canto
  na frente, e agora começam a 2,5 m (galerias de 6 m em vez de 8; os braseiros do fundo foram para perto da porta, em x = ±2,8).
- **Luz** (`scene.ts`, `shapeLight`): a luz ambiente de cada sala (a mesma cor e força de sempre) é repartida em ambiente menor + luz de cima
  (hemisférica: o que olha para cima é mais claro, o avesso das coisas mais escuro) + uma luz fraca de lado. Pisos, espelhos de degrau e as
  duas paredes de um canto deixam de ter o mesmo tom: as formas se separam sem precisar de mais contorno.
- Corrigido de passagem: na Ponte de Madeira, a tocha da C3 do lado da entrada ficava bem na frente dos olhos de quem chega ao patamar (uma
  faixa marrom tapava a vista do fosso); foi para a ponta direita do gradil do patamar (a solução da C3 não muda).

## 44. Direção de arte, primeira leva (implementado; `DIRECAO_DE_ARTE.md`, da branch `claude/puzzles-design`)

Seguindo a ordem da §7 do documento de direção de arte. Capturas de antes em `docs/arte/`.

**Mão e dado (§4.9):** experimentei uma mão em pixel segurando um dado ~40% menor; o Pedro achou que ficou ruim e ela **saiu**: o dado da mão voltou ao tamanho e à posição de antes. Ficou só o giz fora do capítulo 1 (nem em saves antigos; só na sala de teste).

**Interface (§4.11):** uma fonte só, **a do diário**, em todo texto: `tools/build_font.mjs` gera `public/fonts/mdd-pixel.otf` a partir da
tabela de `src/book/font.ts` (cada pixel vira um quadrado; os acentos são os mesmos). Os tamanhos são múltiplos de 10 px (`--fs/--fm/--fl`,
escolhidos em `ui/scale.ts`) para a letra cair em pixels inteiros. **Ícones desenhados à mão** (`src/ui/PixelIcon.tsx`, grades de 12×12 em
texto) no lugar dos símbolos do navegador, com moldura de pedra nos botões do canto. A dica de controles ficou em duas linhas.

**Poeira e sombra (§4.2, §4.8):** saiu a poeira uniforme de todas as salas; `kit.beamDust` põe grãos **só dentro de feixes de luz** (o poço da
sala 1, o buraco do pátio da cisterna, a chama do nicho alto da sala 3). Os braseiros acesos soltam **brasas** que sobem e acendem uma **poça
de luz** no chão. A sombra de contato (`kit.contact`) virou um disco **pontilhado** (Bayer), e está em colunas, pedras, estelas e no **dado
pousado** (que tem a sua, maior e mais fraca quanto mais alto ele está).

**Quadro de estilo: a sala 3 (§6).** "Um corredor baixo onde alguém ensinava a contar." Nada do puzzle mudou.
- **Arquitetura:** abóbada de berço baixa com arcos de reforço e imposta (`shell.vault`), colunas com plinto, toro, colarinho e ábaco
  (`shell.pillar`, vale para todas as salas que usam o casco), batentes grossos com impostas e soleira na entrada e na porta (`kit.batente`),
  um nicho na parede esquerda (`kit.niche`).
- **Materiais:** tijolo nas paredes e na abóbada, lajes no chão, **pedra lavrada** nos arcos, colunas, batentes e na moldura das lousas.
- **Luz:** a chama do nicho alto é a **luz principal com sombra de verdade** (um `SpotLight`, mapa de 512, filtro duro; `Room.shadowLight`;
  o motor só atualiza o mapa de sombra nessa sala). O jogador tem um **corpo invisível que projeta sombra**: quem entra vê a própria sombra
  jogada para a frente, a pista de que há um braseiro atrás dele. Poças de luz, ambiente mais escuro ("escuro de verdade" entre as luzes).
- **Decalques (cada um com um porquê):** fuligem acima dos quatro braseiros e das tochas (`kit.soot`), o caminho gasto da entrada à porta
  (`kit.wear`), os **riscos de giz** de um condenado contando 23 dias, baixos, ao lado da 1ª lousa (contagem, não escrita).
- **Objetos:** uma tigela e um toco de vela apagado no nicho; o dado de pedra meio enterrado com lascas de laje em volta.
- **Partículas:** brasas nos braseiros; poeira só no feixe da chama alta.

Regras que saem da sala 3 para as outras (atualizar `DIRECAO_DE_ARTE.md` quando passarem pela lista da §5): uma luz com sombra por sala, no
ponto que o puzzle quer mostrar; pedra lavrada em tudo que é "feito" (arcos, colunas, batentes, molduras de escrita); fuligem acima de toda
chama; poeira só em feixes; nada flutua sem sombra de contato.

**A presilha do diário** (`book3d.ts`): era uma tira solta que só aparecia com o livro aberto. Agora é uma presilha de verdade: costurada na
capa de trás, dá a volta na borda das folhas e, por cima da capa da frente, a fivela de latão prende num pino. Ao abrir o diário, o livro
sobe fechado, a fivela solta do pino com um clique e a aba se afasta; só então a capa abre. Ao guardar, a capa fecha, a aba volta e prende
(outro clique) e o livro desce. A abertura ficou um pouco mais longa (1,15 s; fechar, 0,85 s) para caber esse tempo.


## 45. Interface de lançamento, passos 1 a 3 (implementado; `INTERFACE.md`, da branch `claude/puzzles-design`)

**1. Espaços de jogo e salvamento automático** (`src/story/save.ts`). Três espaços; cada um guarda, com o prefixo `mdd-slotN-`, o progresso
(marcos), o diário (anotações, carimbos, mapa à mão, folhas), as perguntas do dado, os desenhos do dado já mostrados e um **resumo** (`meta`):
a sala, a posição e o rumo, se a sala já estava resolvida, as salas com a gema achada, o tempo de jogo, o capítulo, a data e uma **miniatura**
(192 × 108, copiada do próprio canvas logo depois de um quadro). O espaço ativo fica em `mdd-slot`; trocar de espaço recarrega a página (as
lojas leem o espaço ao carregar). Os saves antigos (`mdd-progress-v1` etc.) vão para o espaço 1. **Salva sozinho** ao entrar numa sala, quando
uma porta abre ou uma gema aparece (puzzle resolvido), ao fechar o diário, ao pausar e ao esconder/fechar a página (sem miniatura). Um
**dadinho girando** no canto de cima, por ~1 s, diz que salvou. Ao continuar, as salas antes da salva ficam **resolvidas** (`Room.skip()`, novo
em `types.ts`; os respiros não têm trava), a sala da salva também se já estava resolvida, e o jogador volta ao ponto salvo (se ali ainda há
chão; senão, ao começo da sala). Não salva durante a cena de acordar, nas pré-visualizações (`?demo`, `?lab`) nem com `?intro=0` (testes).
*Limite conhecido:* os segredos de cada sala (a gema acesa, as folhas achadas) não voltam acesos ao recarregar; as gemas contam pelo resumo.

**2. Tela inicial, pausa e configurações** (`src/ui/Menus.tsx`, `menus.css`). A **tela inicial** é o poço visto de baixo, com a luz lá em cima
(a câmera fica na sala 1, olhando para cima; o dado some da mão), o logo **provisório** «SENTENÇ» + o triângulo ACENDER no lugar do último A
(o logo definitivo é o passo 6) e as plaquinhas: Continuar (o último espaço usado), Novo jogo (escolhe o espaço; se ocupado, confirma), Carregar
(as três tábuas com miniatura, sala, capítulo, tempo, gemas e data; **Apagar** com confirmação dupla), Configurações e Créditos. "Sair" não
aparece na web. A **pausa** abre com Esc, quando o mouse é solto no meio do jogo ou no botão do celular; o mundo **pára** (o fogo, o tempo, o
dado) e o jogo salva: Continuar · Diário · Configurações · **Reiniciar a sala** (era o botão ↺ do canto; reinicia só a sala, não o jogo) ·
Voltar à tela inicial (salva antes, com confirmação). As **configurações** valem para o aparelho (`src/story/config.ts`, `mdd-config-v1`):
- Áudio: volume geral, música e efeitos (o antigo ♫/♪/∅ vira os volumes na 1ª vez).
- Imagem: janela/tela cheia, qualidade (baixa = sem brilho nem sombra; média = sem sombra; alta = tudo), tamanho do pixel (fino ~270 linhas,
  médio ~200, grosso ~150), brilho, campo de visão, limitar quadros (30/60).
- Controles: sensibilidade do mouse e do toque, inverter o eixo Y, vibração (celular, no erro) e **remapear as teclas** (andar, correr, agir,
  posicionar, diário, reiniciar; a tecla que já era de outra ação troca de lugar; o motor continua lendo as teclas padrão e `config.translate`
  converte).
- Acessibilidade: tamanho da interface (80 a 160%, multiplica o `--ui`), velocidade da escrita dos glifos, reduzir tremores e clarões (o dado
  da pergunta treme menos, as gemas não piscam, o brilho cai), reduzir o movimento da câmera (sem balanço da cabeça nem o campo de visão abrindo
  ao correr), alto contraste nos glifos (a cal brilha mais) e mira sempre visível (desligada, ela só aparece, como um anel, quando há algo a fazer).
- Idioma: português (inglês marcado "em breve").
O visual segue o `DIRECAO_DE_ARTE.md`: tábuas de ardósia com borda talhada e cantos lascados, plaquinhas com a quina de cima clara e a de baixo
escura, ouro só no item escolhido (com os dois pontinhos dos glifos dos lados), a fonte do diário em tudo; navega com setas, Enter e Esc.

**3. Fora os botões do canto e os emojis.** Saíram o som (♫/♪/∅), o ↺ (agora na pausa), o ⓘ com "Recomeçar o jogo do zero" (os créditos estão
na tela inicial e no fim; recomeçar deixou de existir), o ⤓ de instalar e a tela cheia (aba Imagem). No PC não há nada fixo na tela; o botão do
diário só aparece no momento em que o caderno é achado (a tela escurece e ele pulsa) e depois o diário abre com J ou pela pausa. No celular fica
só o botão de pausa (e o do diário, depois do caderno). O ▼ da caixa de conversa virou um triângulo de ouro desenhado; o ✦ do fim saiu.
*Ainda não feito (passos 4 a 6 do `INTERFACE.md` e partes do 2):* controle (gamepad) e seus botões, tamanho/posição dos botões de toque, as caixas
de texto novas, os ícones definitivos em 16×16/24×24 com a tecla no aviso de ação, o logo e o ícone do app.


## 46. Interface de lançamento, passos 4 a 6 e a tela inicial do dado caído (implementado; `INTERFACE.md` revisado, da branch `claude/puzzles-design`)

**A tela inicial (§3.1).** É a sala 1, o Poço, no instante em que o dado caiu. O dado (o do HUD, que tem o rosto e a vida de `dielife.ts`) fica
**deitado de lado no chão de verdade da sala 1**, no ponto em que ele cai na abertura (`dieLie`), no meio do entulho da própria sala: o dado da mão
é posto nesse ponto, no tamanho de um dado de verdade, e desenhado **com a câmera do mundo** (`dieInWorld`, `titlePose`), então tem a perspectiva
e a profundidade da sala; continua na camada dele (luz própria, que gira junto com a câmera, nítido, sem o bloom da sala) e tem sombra no chão da sala. Nada é refeito à parte (o entulho falso do HUD saiu a pedido do Pedro). A câmera fica quase no chão
(18 cm, de quem acordou deitado), à esquerda do dado, e é apontada para o dado cair um pouco à direita do centro (no celular, um pouco mais longe).
O dado fica **reto no chão**, apoiado numa face e um pouco girado (aparece a lateral; o rosto vira para o lado do menu), sem a inclinação de antes. O desfoque é uma **profundidade de campo de verdade e leve** (`uBlur` 0,9 + `uFocus`): o chão e o entulho em volta do dado ficam nítidos, o que
está mais longe ou bem perto da câmera fica um pouco borrado, sem achatar a sala (o Pedro achou que o fundo muito borrado parecia 2D). Atrás do dado, o cone de luz do poço com a poeira. No jogo novo, a câmera sobe de fato pelo poço até o
branco. A câmera fica baixa e "respira" 1,5 cm; a luz respira (o brilho sobe e desce 3%). O **olho** segue o mouse no PC; com o
teclado, olha para a opção marcada; no celular, para onde o dedo tocou e depois volta a vaguear; pisca; **cochila** depois de 30 s sem ninguém
mexer (`LifeInput.sleepAfter`) e acorda num pulo; dá um **pulinho** quando a opção marcada é "Novo jogo" (e fica **abatido** em "Sair", que só
existe fora da web). **Transições sem tela de carregamento:** *Novo jogo*: o dado pisca devagar, a câmera **sobe pelo feixe** (o entulho e o dado
ficam para baixo) até o **branco**; a página recarrega já no jogo novo e o branco vira o preto da cena de acordar. *Continuar* (no mesmo espaço):
o dado dá um **pulinho para fora do quadro** e a imagem se desfaz **em pontilhado** (a ordem de Bayer do próprio dithering; `uDis` + uma cópia do
último quadro, `rtSnap`) para o lugar salvo. *Outro espaço*: o mesmo pulinho, o pontilhado vai para o preto, recarrega e volta do preto em
pontilhado. *Créditos*: os nomes sobem devagar à esquerda enquanto a câmera **gira em volta do dado**. *Depois do capítulo 1* (marco `cap1`, posto
no fim da demonstração): o fundo passa a ser o último lugar salvo.

**Passo 4, caixas de texto (§5).** As molduras de pedra são uma imagem de 24 × 24 em **9 pedaços** (`border-image`, borda de 8 pixels, cantos
lascados, quina de cima clara e de baixo escura), geradas pixel a pixel por `tools/build_frames.py` (`src/ui/frames.css`); o tamanho do pixel na
tela é `--px` (`ui/scale.ts`). O **mundo** fala numa tábua de pedra com a placa do nome embutida; a do **Escrivão** tem a moldura de **ouro** do
manto. O **pensamento** do jogador é uma **tira de papel** rasgada nas pontas, com a tinta do diário (os parênteses de antes saíram: o papel já diz
que é pensamento). A **pergunta do dado**: o glifo numa tábua de pedra e **5 plaquinhas de pedra**; "não sei" numa plaquinha lisa, sem talho. Os
**avisos** (avistado, gema) e o dadinho de salvar ficam numa plaquinha pequena de pedra no canto de cima. O balão do dado continua como era.

**Passo 5, ícones (§6).** Todos redesenhados pixel a pixel em `tools/build_icons.py` (gera `src/ui/icons.ts`): **16 × 16** no HUD e **24 × 24**
nos menus, traço de ouro de 1 pixel, pintado só no que se coleta (gema, página), só ouro e brasa além da pedra. Seguindo a revisão da folha:
pegar = a mão com ponto; abrir = porta em ARCO entreaberta (não as duas barras); ler/olhar = olho em AMÊNDOA (não o losango); arremessar = arco com
seta curva; posicionar = o dadinho descendo numa curva até um chão ondulado; girar = setas curvas em volta de um ponto; desenhar = toco de giz
deixando uma linha ondulada (não a diagonal solta); apagar = mancha pontilhada com o giz deitado (não o X); diário = livro só em traço; fechar = uma
tampa de pedra descendo; confirmar = ✓ assimétrico de braço esquerdo curto e curvo; voltar = arco curvo para a esquerda; configurações = engrenagem
de pontos e um anel; abas: sino (áudio), janela em arco com sol e morro (imagem), controle de mão (controles), pessoa de braços abertos
(acessibilidade), balão de fala com escrita ondulada (idioma). **Pausa = uma ampulheta** de bulbos redondos: as duas barras do símbolo de pausa
comum são a palavra ABRIR. O **dado** é desenhado em perspectiva, sem pontos (pontos numa face são os números da língua), e os dadinhos dos ícones
de ação são pintados, sem o ponto no meio (um quadrado com ponto no meio é UM). O **aviso de ação** agora é uma plaquinha de pedra embaixo, perto do
centro: a **tecla** (de pedra, a letra na fonte do jogo, a que estiver configurada) + o **ícone da ação** (pelo verbo: pegar, abrir, ler, agir) +
o texto; no celular, sem a tecla. A mira vira um pequeno anel de ouro quando há algo a fazer.

**Passo 6, logo e ícone do app (§7).** `tools/build_logo.py` desenha o logo «SENTENÇA» numa grade de 11 linhas, hastes de 2 pixels, o **Ç com a
cedilha desenhada à mão**, e o último A é o **glifo ACENDER de verdade**: três linhas da grossura das hastes ligando um ponto em cada vértice, a
**brasa** no de cima, nada dentro nem solto. A tela inicial o pinta em pedra talhada (luz em cima, sombra embaixo, contorno e sombra projetada).
O **ícone do app** (`public/icons/*.png`, 192, 512, 512 mascarável e 180 para o iPhone) é a face do dado: pedra escura, moldura e cantoneiras de
ouro, o triângulo ACENDER no meio com a brasa em cima. *Não mudei o nome do app no manifesto* ("Masmorra do Dado"): o `INTERFACE.md` pede para
conferir antes se «Sentença» está livre na Steam e nas lojas. (Depois: o nome mudou para «Sentença» no §89, e o ícone virou o dado 2D da
tela de carregamento no §90.)
*Ainda não feito:* os botões do controle (gamepad), o vetor limpo do logo (para loja e cartaz) e a aba do mapa no diário com o ícone novo (o diário
desenha as próprias abas no papel).


## 47. Correções vistas pelo Pedro no celular e ajustes de cena (implementado)

**Decalques.** A poça de luz (`kit.lightPool`) e o desgaste (`kit.wear`) vazavam por cima da base dos objetos e das paredes vistas em ângulo
baixo: o `polygonOffset` era alto (-3/-4). Agora o offset é no máximo -1/-1 e o plano fica 3 cm (poça) e 1,5 cm (desgaste) acima do chão; a poça
tem névoa como o resto. O braseiro aceita o raio da poça (`makeBrazier(..., poolR)`): na sala 3, o da direita da porta tem poça menor.
**Lousa de parede** (`firegrid.ts`). Era um plano a 1 cm da parede, e a moldura de pedra lavrada da sala 3 (6 cm de espessura) ficava NA FRENTE
dele: de longe e no celular a lousa sumia e ficavam só os buracos. Agora a lousa é uma laje com espessura, afastada 2,5 cm da parede, e a moldura
da sala 3 é fina e fica atrás. **Lampiões apagados** viraram tigelinhas de bronze (bojo, pezinho, um aro claro na borda e um brilho de óleo no
fundo): lê-se "isto se acende", não "buraco de bala". **O dado de pedra da sala 3** saiu de perto do braseiro (a face de cima não estoura mais em
laranja; a pedra ficou um pouco mais escura) e os pontos viraram discos que não recebem luz, redondos, com um aro de pedra clara: UM em cima,
DOIS virado para o meio da sala, TRÊS virado para quem vem da entrada, legíveis de longe e no celular.

**Tela inicial.** O título «SENTENÇA» ficou grande (cerca de 60% da largura) e centralizado no alto; as opções ficam embaixo, à esquerda.

**Cenas.** Na abertura, nas cenas travadas, com o dado no centro da tela e quando o caderno é achado (inclusive enquanto o dado fala do caderno)
o jogador **não olha em volta** (`lookLocked` em `scene.ts`) e a **mira some** (`onCine`). **O dado caído** (abertura) para com uma face lateral
virada exatamente para o jogador e, nela, o **rosto de olhos fechados**; a câmera volta para ele com zoom; ele abre os olhos devagar, pisca,
**acorda** num pulinho com as sobrancelhas lá em cima, olha para um lado e para o outro, olha para o jogador, e só então fala. Ao pegá-lo, a face
volta a ser a de sempre (o rosto da mão é o do dado do HUD).

**O tutorial do caderno** (`book3d.ts`). Depois de escrever a 1ª anotação (BRASEIRO), o caderno vira até o índice e o jogador tem de passar por
**todas as partes** (símbolos, faces, textos, páginas dela, mapa, notas); ao chegar a cada uma pela 1ª vez, o personagem **pensa alto** sobre o que
é aquilo ("Parece um mapa. As salas por onde eu passei...", "Esta letra não é minha...", "Faltam folhas. Alguém arrancou."). Tentar guardar o
caderno antes diz o que falta ("Ainda não olhei as faces, o mapa e as notas.") e volta ao índice. No fim: "Pronto: vi tudo... Posso guardar o
caderno." Com o caderno aberto, os pensamentos aparecem no alto da tela, numa tira mais baixa (o rodapé das páginas tem as ferramentas do mapa).


## 48. A leitura do caderno e o tom de "ler sem entender" (implementado; tom decidido com o Pedro, ver HISTORIA.md)

**A ordem do caderno** agora é a dela: o índice, o **relato** (duas páginas) e as folhas arrancadas, os símbolos, as faces, os textos, o mapa e as
notas (`layout` em `src/book/pages.ts` ganhou `dictAt`; o índice lista "Páginas dela" primeiro). O relato estava numa página só e passava do
limite (16 letras × 13 linhas): justamente a frase final, "não acredite em tudo o que eu", era cortada. Agora são duas páginas (`HER_RELATO` em
`src/story/herpages.ts`), e duas folhas arrancadas que passavam do limite foram reescritas para caber.
**A leitura guiada** (`book3d.ts`): o caderno abre e vira sozinho até o relato; o jogador lê e pensa em perguntas ("De novo? Quantas vezes ela
acordou aqui?", "Embaixo da luz. Eu também acordei embaixo da luz.", "'Não acredite em tudo o que eu...' O quê? Por que ela parou?", "Onde ela está
agora?"); o caderno volta ao índice ("Ela arrumou o caderno como quem pretende voltar."). Ele passa por todas as partes, e em cada uma, na 1ª vez,
pergunta a si mesmo o que é aquilo (os símbolos: "eu vi na parede. Como já estão aqui?"; o mapa: "Eu não desenhei isso. O caderno sabe por onde
eu andei?"; as folhas pautadas: "As últimas dela? Ou as primeiras minhas?"; as folhas arrancadas: "Por ela? Ou por alguém que não queria que
fossem lidas?"). Nos símbolos, o caderno vira até BRASEIRO: "Embaixo de um deles, a letra dela: um desenho e um ponto de interrogação. Ela
também não sabia. E eu? O que eu acho que é?" e o campo abre. Tentar guardar antes de ver tudo: "Ainda não olhei os quadrados e o desenho. Ela não
deixaria nada sem olhar." No fim: "Ela contava tudo. Talvez fosse o jeito de não esquecer. Vou contar também."
**Sem voz de sistema no caderno:** os textos de instrução das páginas vazias viraram a letra dela ("o que eu vi", "o que eu acho",
"frases inteiras, quando eu achar"). **O mesmo tom no resto:** pensamentos da abertura e da porta ("Caí? Ou me jogaram?", "Continua trancada. Por
fora ou por dentro?", "Pesa na mão como se me conhecesse. Conhece?") e as legendas das salas (uma observação e uma pergunta, sem entregar puzzle).

*Ajuste (pedido do Pedro): menos indagações.* O personagem constata mais e pergunta pouco: no relato ficou uma pergunta só ("Onde ela está agora?"), cada parte do caderno tem um pensamento curto sem pergunta, e as legendas e pensamentos da abertura voltaram quase todos a afirmações; ficaram poucas perguntas pontuais ("E eu, o que acho que é?", "Caí? Ou me jogaram?", "Conhece?", "E eu, tenho quanto tempo?", "Qual delas é verdade?").

*Ajuste 2 (pedido do Pedro): falar pouco.* O problema não era perguntar, era falar demais. O personagem agora fala só nos momentos críticos, em frases curtas e assertivas, sem repetir o que a tela já mostra: o relato tem 3 pensamentos ("A letra não é minha.", "Ela também acordou embaixo da luz.", "E parou no meio."), cada parte do caderno uma frase de 2 a 5 palavras ("Os da parede. Já estão aqui.", "A sala onde acordei.", "Arrancadas."), a anotação "Ela não sabia o que era. E eu?"; a abertura tem 4 linhas ("Dói tudo.", "Caí? Ou me jogaram?", "Luz, lá em cima. Alto demais.", "Preciso de uma porta.") e as legendas das salas têm 2 a 5 palavras. A regra está no topo do subagente `narrador`.


## 49. O escuro da Casa e a R5 A Antecâmara Fria (implementado; PUZZLES_PROPOSTAS.md Ficha 1 e Ficha 9b)
**O escuro** (`ctx.blackout(segundos, aoEscurecer?)` e `ctx.dark()`): a luz ambiente e as luzes emprestadas caem a 8% em 0,15 s, ficam o tempo
pedido e voltam em 0,6 s; se há conversa ou o balão do dado na tela, o escuro espera. As **punições das salas de fogo** (`fire.ts`: frases
apagadas, placa que abafa, ordem errada com penalidade) agora trazem o escuro de **2,5 s** (`FireSpec.blackout` muda; a futura sala 13 "O Escuro"
usará 4 s). A **cal**: glifos verde-limão pálidos que só aparecem com a luz abaixo de 25% (opacidade = 1 − luz).
**R5 A Antecâmara Fria** (`src/scene/rooms/respiro5.ts`): 6 × 6 m, teto 3 m (a Ficha pede 4 × 6 e 2,4 m, mas a porta do jogo tem 2,65 m e o
batente ocupa ±1,6 m: para a moldura caber ao lado da porta a câmara ficou mais larga). Moldura vazia com o lugar da marca e um soquete frio
embaixo; o dado da mão olha para ele. Acender: escuro de 4 s, a cal «ABRIR PORTA CONFIRMADO» na moldura (as palavras vão para o caderno), a porta
abre no escuro; a luz volta, a moldura está lisa, a porta segue aberta. Repetível. Fica antes do Tribunal até as salas 15 a 17 existirem.
**Salvamento:** com uma sala nova no meio da lista, o jogo procura a sala salva pelo **nome** (os índices mudam).


## 50. Revisão de coerência dos textos (feita pelo subagente `narrador`, aplicada com as decisões do Pedro)
- **Caderno:** a página das faces sem descrições de manual (o nome das que o dado tem; "?" em sépia nas outras; título só "FACES"); "VI EM" no
  lugar de "AVISTADO EM"; mapa e bandeja vazios com "..." em sépia; "Guardar" no índice; a etiqueta da capa diz "CADERNO"; o índice conta só as
  folhas dela que já existem no jogo (4, não 7). Pensamentos corrigidos para baterem com a tela: "Os que eu vi. Já estão aqui." (os símbolos vêm
  também das falas), "Ela não achou nenhuma." (textos), "Onde acordei. E aqui." (o mapa já tem duas salas).
- **Glifos:** «BRASEIRO ONDE» e «DADO ONDE» sem a pergunta dobrada (ONDE já pergunta); o dado começa por EU quando fala de si («EU SENTIR FOGO»,
  «VOCÊ AJUDAR EU ?»); ao achar o caderno o dado diz «LIVRO» (com o desenho do livro) e «VOCÊ PEGAR LIVRO» (uma palavra nova por frase) e, depois, «VOCÊ ABRIR LIVRO»; a 1ª frase dele é «VOCÊ CONDENADO BOATO».
  A porta da Ponte termina em CONFIRMADO (a 1ª depois da sala 8).
- **Legendas:** O Pano "Panos sobre a pedra."; A Ponte "Madeira sobre o fosso." (não entregam o puzzle). A sala 8 diz "Uma lousa. Uma grade." (a folha 3 dela já
  fala das duas frases). As legendas de acerto e erro não dão regra nem dica: "Igual ao da parede.", "Não era isso.", "Apagou tudo.", "Pilares.";
  a gema da R2 diz "Fria na mão." (não confirma o erro plantado da folha 4); as faces dizem só "Pesa." / "Queima."; "Longe demais" sem tutorial.
  No léxico, PEGAR, ABRIR e LIVRO passam ao capítulo 1 (o dado já as mostra no Vestíbulo); a R5 entrou no `verify_vocabulario.mjs`.
- **Interface:** "Caderno" no botão, na pausa, nas configurações e nas telas; o aviso de símbolo novo diz só "Anotado no caderno."; a face selada
  mostra "Selada." (sem tutorial). O quiz sem traduções; "cantos" virou "seis".

## 51. O rosto vivo e o pixel no PC (pedidos do Pedro)
- **(mudou: §190, Pedro 12/12: agora há caras — alegria, medo, curiosidade, tristeza, desconfiança, sono —; os gestos abaixo continuam por
  cima delas, e «nada de sorriso, tristeza ou raiva» vale só para o neutro.)**
- **O rosto do dado mexe tudo, mas a expressão é sempre NEUTRA** (`dielife.ts` → `RostoMove`; desenho em `tracos()` de `textures.ts`). A boca é sempre
  uma linha **reta**: abre como fenda enquanto a fala está sendo escrita no balão (sílabas de 1 a 3 px, no ritmo da escrita: `talkingNow()` em
  `scene.ts`), entreabre para respirar, aperta os lábios, desliza para um lado, abre grande só no **bocejo** (quando o sono chega). As pálpebras
  de cima descem (foco quando ele quer muito ir a algum lugar, meio piscar, sono); o nariz dá fungadas; as sobrancelhas dão um lampejo de atenção
  quando algo se abre. Nada de sorriso, tristeza ou raiva: nenhuma linha curva na boca, nada de sobrancelha torta. A boca usa aproximação
  exponencial (estável com qualquer taxa de quadros).
- **Menos pixelado no PC (meio-termo):** o jogo desenha ~240 a 290 linhas na vertical em telas com 600 px de altura ou mais (alvo 280; 270 numa
  tela 1080p). Antes eram ~200 em toda tela (num monitor grande cada pixel virava um bloco de 5 a 7 e ficava difícil de entender); 360 tirou o
  pixel art demais. No celular continua ~200. A opção "Tamanho do pixel" vale nos dois (PC: fino 360, médio 280, grosso 200; celular: 270, 200, 150).
- **A pergunta do dado não abre mais a pausa:** o jogo solta o mouse para as opções já na subida do dado (antes de a pergunta estar "ativa"), e
  soltar o mouse no meio do jogo abre a pausa. Agora a pausa por mouse solto não vale quando foi o próprio jogo que soltou (pergunta do dado,
  cena do dado ao centro, abertura, cena de queimar).

## 52. O capítulo 1 completo (as salas da branch de puzzles montadas)
Com as fichas de `PUZZLES_PROPOSTAS.md` §4, o capítulo 1 ficou com **24 salas**: os puzzles 12 a 17 do plano (A Sombra, O Escuro, A Lei Pequena, O Fogo que
Corre, Os Que Dizem o Mesmo, A Memória da Casa), os respiros R3 (A Galeria dos Condenados) e R4 (A Escadaria), a Biblioteca (térreo, entre O Pano e Os
Apelidos), a R5 entre a 16 e a 17 do plano e o Tribunal no fim. Soluções em `PUZZLES.md`; provas em `tools/verify_*.mjs` (todos passam).
- **Construtor `fire.ts`:** regra `custom` (a sala julga com `api.markSolved()` / `api.punish(frio)`), `accept()` na regra `order` (a ordem só vale se a sala
  aceitar: o estandarte certo queimado), braseiros com altura (`y`), porta num andar alto (`doorY` → `exitDy`), chão e dado com alturas vindos do `extra`
  (`floorY`, `dieFloor`), frase da porta opcional (`words: []`), sala a céu aberto (`sky`), estado dos panos para o `extra`.
- **A cal** (`src/scene/cal.ts`): escrita verde-pálida que só aparece abaixo de 25% de luz e manda as palavras ao diário na 1ª vez; na parede ou no teto.
  Usada em O Escuro (teto), O Fogo que Corre (MENOS no teto, C5), A Memória da Casa (o quadro vazio) e na R5.
- **O escuro** também apaga a luz que o dado da mão carrega e a marca de mira (numa sala baixa elas acendiam o teto e cobriam a cal).
- **As folhas dela** 5, 6 e 7 ganharam texto (Galeria: a pista do Escuro e o erro sobre PEQUENO; Escadaria: "a forma de alguma coisa que eu conheço").
- **Ainda fora:** os segredos que dependem de voltar (S5, as palavras do escuro nas salas 2, 7 e 11; S8, o soquete do poço), os atalhos dos respiros e a
  cena da página do Escrivão que some ao voltar; o pedestal vazio do Museu fica para o capítulo 2 (mudou com a história nova, §109: a chave está com ela, no cinto do Escrivão; o pedestal fica vazio e o Museu do cap. 2 pesa nomes).

## 53. Frases acendíveis: apagada × acesa e fácil de acertar (pedido do Pedro, jogando)
Dois problemas: a frase apagada era cal branca e brilhava com a luz da sala (acender só punha uma chaminha no soquete: apagada e acesa pareciam
iguais) e era difícil acertar (mirava-se o soquete, de 15 cm, e o toque só valia com |dy| < 0,4 m e a menos de 1,1 m da parede, sem nada dizendo isso).
- **O fogo da frase** (`src/scene/burnline.ts`, usado pelos tabletes `lit` e pela frase da porta em `judge: 'door'`):
  - **apagada** = pedra: sulcos escuros e a cal fraca e fosca (a inscrição fica `burnable` e não pega o brilho geral da cal); lê-se de perto;
  - **acesa** = o fogo CORRE pelos sulcos do soquete até o fim da frase, **traço por traço**, na ordem da escrita (`drawGlyphPart` em
    `book/font.ts`; ~0,24 s por símbolo, uma chaminha corre na frente); glifos laranja-dourado com cor > 1 (o bloom pega), **halo quente** na
    parede (sem névoa) e uma luz de verdade (emissor), e a **chama na prateleira** marca cada frase acesa de longe;
  - **ao apagar** (erro, punição): **fuligem** escura por ~2 s **depois que a luz volta** (no escuro da punição ela não começa a sumir), e volta a
    ser pedra.
- **Acertar:**
  - **realce de mira**: com a face de Fogo na mão e a mira sobre uma frase acendível (até 12 m), contorno dourado na frase e a mira vira o
    ícone de acender (`Room.fireAim`; `onFireAim` no App);
  - o arremesso feito assim **vai até o ponto da mira** (o arco é calculado: antes o dado chegava ~0,5 m abaixo, na frase de baixo);
  - **ajuda de mira**: um arremesso de Fogo que passa a 0,5 m (0,75 m no celular) de uma frase acendível se curva até ela (`Room.fireNear`);
  - **mais folga**: na vertical, metade do espaço até a frase vizinha; até 1,5 m da parede; ao longo, a frase inteira e a prateleira. O dado em
    voo conta pelo ponto onde **vai bater** na parede (sem isso, num arco, ele entrava na faixa ainda subindo e acendia a frase de baixo);
  - **um toque por arremesso** em todas as salas (o dado que quica numa frase e cai pela de baixo não a acende);
  - o **soquete é uma prateleirinha**: posicionar o dado nela (botão direito / G / POSICIONAR) acende a frase (é um ponto de encaixe);
  - **altura**: toda frase acendível fica entre **1,3 m e 2,0 m**. Duas linhas por tablete no tamanho normal; com mais, as linhas se apertam e as
    letras encolhem. Por isso o tablete de três linhas da direita do Confirma virou dois (duas linhas em dz 5,5 e a terceira em dz 12).
- Testado (Playwright, PC 1280×720 e celular emulado com toque, 844×390): no Confirma, as três confirmadas acendem na 1ª tentativa de 2, 2,5 e
  3 m (uma delas mirando 0,6 m fora do centro); o boato pune e deixa a fuligem; posicionar na prateleira acende; em O Boato Verdadeiro as quatro
  certas e a da porta acendem e a Casa aceita. Não testado num celular de verdade.

## 54. Fogo de verdade, fissuras na pedra, tochas longe da escrita (pedido do Pedro)
- **Acesa = fogo de verdade** (`burnline.ts`): além do sulco em brasa viva (o brilho ondula ao longo do traço, shader), **línguas de fogo**
  dançam em cima dos traços (um `THREE.Points` por frase: cada chama é uma gota desenhada no shader, que tremula e balança; nasce quando o fogo
  que corre chega àquele ponto, `glyphSamples` em `book/font.ts`) e **brasas sobem** (outro `Points`). Ao apagar, as chamas encolhem e o sulco
  esfria de laranja a vermelho-escuro antes da fuligem. A chama do soquete ficou pequena (o fogo de verdade está na frase).
- **Apagada = fissuras na pedra**, não cal: sulco escuro, a borda de cima lascada pegando a luz, rachaduras finas saindo dos traços; legível de
  perto, quase some de longe. A moldura dos tabletes acendíveis também é só talho (sem cal, sem brilho).
- **A pista sem dica** (sutil, nunca escrachada): uma mancha velha de **fuligem acima** de cada frase acendível (ali já queimou; a fumaça sobe) e,
  de tempos em tempos (4 a 10 s), uma **brasa adormecida** que reluz no fundo de uma fissura e se apaga (só enquanto a frase espera o fogo e a
  Casa aceita fogo). Junto com a brasa pulsando na prateleira, o jogador sente que aquilo pode queimar.
- **Tochas longe das escritas** (`fire.ts`): as tochas de leitura dos parágrafos ficam a **1,6 m** da moldura (e da prateleira) e **acima** da
  escrita (~0,75 m mais altas); entre dois parágrafos só há tocha se couber a essa distância dos dois.
- **Subagente `cenografo`** (`.claude/agents/cenografo.md`): level design e arte, com as regras deste documento e da `DIRECAO_DE_ARTE.md`, a
  gramática visual do jogo (o que cada brilho significa) e a regra de ouro de não quebrar puzzles.

## 55. O fogo novo em todo glifo que acende
- O fogo das frases acendíveis (o traço em brasa correndo na ordem da escrita, as línguas de fogo, as brasas que sobem, o halo) agora vale para
  **qualquer palavra talhada que acende com fogo**: a frase da porta que acende junto com os braseiros, a Casa lendo a frase da porta quando
  ela abre (palavra por palavra), as lousas, os rótulos que acendem quando o puzzle é resolvido, o CONFIRMADO/BOATO da Confirma, a Ponte, os
  Apelidos, o Vestíbulo...
- Como: `inscription.ts` cria, na 1ª vez que o `fire` de uma palavra passa de 0,2, o fogo dela (`makeWordFire` em `src/scene/firefx.ts`) e o
  atualiza a cada quadro (`setGlow`, chamado pelo motor nas salas ativas). Nenhuma sala precisou mudar: todas já acendiam escrevendo `p.fire`.
- Valores parciais continuam valendo: palavras que **pulsam** ou acendem **pela metade** (o TEMPO que pulsa, a contagem n/4, o BOATO que pisca)
  pulsam com o fogo junto; a palavra só "apaga" depois de 0,4 s abaixo de 0,05 (um piscar rápido não recomeça o fogo). Ao apagar, o traço esfria
  de laranja a vermelho-escuro e some.
- Apagadas, essas palavras **continuam de cal** (são textos para ler); só as frases ACENDÍVEIS (tabletes `lit`) são fissuras na pedra (§54).
- As peças do fogo (shaders das chamas e brasas, o traço em brasa, a mancha macia) moram em `firefx.ts` e são as mesmas das frases acendíveis
  (`burnline.ts`); as medidas da célula de um glifo, em `glyphcell.ts`.

## 56. Luz no lugar do fogo nos glifos (pedido do Pedro)
O fogo de verdade nas letras (§54–§55) deformava o glifo: as chamas por cima mudavam o desenho e confundiam a leitura. Trocado por **luz**:
- **Acesa:** o glifo continua **nítido**, no desenho exato (o traço aceso é só um pouco mais largo que o sulco), e **brilha num dourado meio
  mágico**: miolo quase branco, borda dourada, cor > 1 (o bloom faz o brilho). A luz aparece **traço por traço**, na ordem da escrita (0,2 s por
  símbolo), e depois fica: **respira** devagar e um **reflexo corre** ao longo dos traços. Halo dourado macio na pedra e uma luz de verdade.
- **Apagada (frases dos puzzles):** fissura na pedra **sem brilho nenhum**. Saiu a "brasa adormecida" que reluzia de vez em quando; fica só a
  mancha velha de fuligem acima (não brilha) e a brasa do soquete/prateleira (o sinal de "isto pode ser aceso", §25).
- **Ao apagar:** a luz esmaece em âmbar e some; na punição, a fuligem de ~2 s continua.
- Vale para as frases acendíveis (`burnline.ts`) e para **toda palavra talhada que acende** (`makeWordGlow` em `firefx.ts`, via `p.fire`;
  palavras de cal continuam de cal quando apagadas). Saíram as chamas e as brasas (os `Points` com shader).

## 57. Frase acendível apagada em marfim (pedido do Pedro)
A fissura preta da frase apagada (§54) confundia com a parede (o rejunte dos tijolos também é escuro). Agora a frase que ainda não foi acesa é
o sulco talhado preenchido de **marfim**: um branco meio amarelado, pálido (cor de osso), **fosco** e sem brilho nenhum, diferente do branco
da cal das escritas comuns (que brilha um pouco). São três tons que não se confundem: **branco** (texto para ler), **marfim** (frase que pode
ser acesa), **dourado luminoso** (acesa). Para a luz quente não "acender" o marfim, ele é um pouco menos claro que a cal e a luz de verdade que
a frase acesa projeta ficou fraca (o brilho fica na frase, não nas vizinhas). A moldura do tablete acendível é do mesmo marfim, sem brilho.

## 58. Brilho só no desenho, mais contido (pedido do Pedro)
- Saiu a **faixa de luz** (halo retangular) atrás das frases e das palavras acesas: o brilho fica **só no desenho do glifo**, um brilho macio e
  estreito que segue cada traço (testado primeiro atrás de `?glifo=suave` e aprovado; agora é o padrão e o parâmetro saiu).
- **Mais contido** para não deformar os glifos (eles têm traços curtos e pontinhos próximos, que um brilho largo junta): o traço aceso tem a
  largura do sulco, o brilho em volta é estreito e fraco, a cor fica só um pouco acima de 1 (o bloom dá um brilho leve, sem borrar) e o reflexo
  que corre pelos traços e a respiração ficaram discretos. A luz de verdade que a frase projeta continua fraca.
- De longe, as frases acesas aparecem como traços dourados (sem o bloco de luz); ainda dá para contar quantas estão acesas.

## 59. A luz espera a cena do dado; o pulso (em teste)
- **A frase acendível só começa a ser escrita depois da cena do dado queimando** (`ctx.paused()`): antes a luz escrevia por trás do dado em
  chamas e o jogador perdia a escrita traço a traço. Agora ela acontece à vista. (Vale para o jogo, já.)
- **Pulso** (aprovado pelo Pedro; vale para as frases acendíveis e para toda palavra que acende): o clarão **anda com a escrita, da esquerda
  para a direita**: cada símbolo clareia no instante em que a luz chega nele e assenta no brilho contido (§58) em ~0,75 s, numa onda que segue
  o ritmo da luz acendendo. É uma camada de luz no formato exato dos traços (`makeFlashMesh` em `firefx.ts`; o shader acende cada ponto quando
  a luz passa, por `uRunV`, os símbolos já percorridos). A luz de verdade da frase também anda com a onda (esquenta a parede por onde ela passa,
  de leve, para não dourar a frase apagada vizinha) e depois volta devagar para o meio. Não deixa nada atrás da escrita nem deforma o glifo.
  (Na 1ª versão o clarão vinha todo de uma vez no fim e a luz ficava no meio da frase: parecia pulsar só no centro.)

## 60. Som: passos, fogo, pedra e o AMBIENTE (pedido do Pedro; feito pelo subagente `sonoplasta`)
Continua tudo com **gravações reais** (CC0 do OpenGameArt e os instrumentos do FluidR3_GM); só se recorta, filtra, sobrepõe, inverte e emenda
(`tools/build_audio.py`, downloads em `tools/fetch_audio.sh`, créditos em `public/audio/CREDITS.txt`). Efeitos: 0,39 → 0,58 MB; áudio
total (com os instrumentos): ~2,2 → ~2,4 MB.
- **Passos** (um som FIXO por piso, decisão do Pedro; pé esquerdo e direito alternam sempre na mesma ordem e recomeçam no esquerdo depois de
  parar): **pedra** = sapato de couro em pedra (Fantozzi), no lugar da bota abafada; **degrau** = o mesmo sapato com o peso do corpo (o baque da
  bota em concreto por baixo), que o motor escolhe sozinho quando o passo sobe ou desce mais de 12 cm (escadas e rampas; nenhuma sala precisa
  marcar); **entulho** = o passo com pedrinhas soltas (`Kit.zone('rubble')`, hoje no entulho embaixo da boca do Poço). Tapete, placa e poça
  ficam como estavam. Não há piso de madeira no capítulo 1 (a madeira da Ponte é a calha do fogo, não se pisa nela).
- **Fogo**: acender = a chama pegando ("fff") de um bastão de fogo de verdade (LEGIT Audio), com o tímpano por baixo; **tocha** (`key` com
  "tocha") e **pano/estandarte** (`key` "pano"/"dm…") têm gravações próprias (menor; lufada que estala). **Chama apagando** = a lufada ao
  contrário (o fogo é "sugado") e um chiado curto de brasa. **Fogo por perto**: o laço da chama (só das luzes LARANJA: braseiros, tochas,
  panos, canaletas; céu, porta e a luz mágica das frases não crepitam) vem **do lado em que está** (a média dos fogos próximos) e abafa com a
  distância; por cima, **estalos soltos** tirados ao acaso de gravações de faíscas, mais frequentes perto: o fogo nunca se repete igual.
- **Pedra**: porta que **sobe** = arrasto grave, raspar, o baque ao travar e pó/pedrinhas caindo; porta que **desce** = raspar acelerando e o
  baque pesado; **pilar subindo** (`ctx.sfx('rise')`, antes era o som da porta) = arrasto mais lento e grave, pedrinhas e o baque no fim.
- **A frase que acende** (`Ctx.glyphLight`, `makeBurnLine({ onGlyph })`): a cada símbolo que a luz escreve, da esquerda para a direita, uma
  nota de celesta que sobe (harpa por baixo), do lado em que está a frase; no último, a harpa assenta num acorde (a Casa leu).
- **O escuro da Casa** (`'dark'`): a chama sugada e um grave abafado e distante (o tambor de tronco). Porta, pilar, erro, peça e o escuro
  **abaixam o ambiente** por ~1,6 s (nada cobre o que o jogador precisa ouvir); a pausa também abaixa.
- **AMBIENTE** (`Room.ambience`, opcional; ajudas em `src/scene/ambience.ts`):
  - **vento** (`wind(x, z, pésY)`, montado com `windNear` a partir das aberturas): um trecho calmo da tempestade Arwen em laço de 16 s, mais
    forte e mais claro perto da abertura, abafado longe, com **rajadas** de vez em quando onde venta de verdade. Onde: o **Poço** (desce pela
    boca), o **pátio da Cisterna** (o pátio todo, mais forte sob o buraco de luz), a **boca do fosso** da Ponte (mais fraco lá embaixo), a
    **Escadaria** (pelas janelas de grade e mais quanto mais alto), o **claustro** de «Os Que Dizem o Mesmo» (forte no pátio, entra pouco nas
    galerias) e um ar leve sob o óculo da Biblioteca;
  - **gotas** (`drips`): espaçadas (2 a 6,5 s), com eco de pedra, do lado em que pingam, até ~9 m: no Poço, na cisterna, no fundo do fosso,
    ao pé da Escadaria e num canto da Antecâmara Fria;
  - o **ar da sala**: o mesmo vento, mais lento e só o grave, bem baixo, sempre; e a **reverberação muda com o tamanho** (`size`, ou
    estimada pelo volume da sala): corredor e câmara pequena abafam (sala curta), salão alto e o fosso ecoam (sala longa). O corredor da
    Cisterna é curto e o pátio, longo;
  - **a Casa respira**: de 1 a 2,5 min, só num momento calmo (sem conversa, cena, escuro ou pausa), um grave distante com um suspiro de
    violoncelo, ou pedra rangendo longe, ou os dois; nunca o mesmo duas vezes seguidas.
- Desempenho: poucos laços compartilhados (fogo, vento, ar, dado rolando), o volume muda e a fonte não se recria; volumes e filtros mudam ~10
  vezes por segundo; tudo é decodificado no `unlock()`. Tudo vai pelo canal de **efeitos** (Configurações → Áudio).
- Testes (dev): `__mdd.audio()` traz `log` (o que tocou) e `amb` (vento, tamanho, fogo e lado, gotas, calma); `__mdd.sfxPlay(nome, v, key)`.

## 61. Mockup da direção de arte nova: o Vestíbulo como salão de colunas (cenógrafo, pedido do Pedro)
O Pedro pediu um nível "AAA" de ambientação, **sempre em pixel art**, com uma foto de referência (cripta de colunas redondas e abóbadas de
aresta, tochas, escuro de verdade) e quis ver primeiro uma sala pronta. A sala 2 (O Vestíbulo) virou o mockup. **Nada do puzzle mudou**: os três
braseiros, a frase «ACENDER DOIS», a porta e o caderno estão nos mesmos lugares; a sala ainda se resolve com exatamente dois acesos.
- **Sombras de verdade nas chamas** (`scene.ts`, "luzes COM SOMBRA"): duas PointLights com sombra (mapa de 256, filtro duro) emprestadas às chamas
  marcadas (`Emitter.shadow`) mais perto do jogador; ficam sempre na cena (sem recompilar shaders ao trocar de sala); o mapa de cada uma é refeito em
  rodízio. Colunas, arcos, banco, entulho, o corpo do jogador e o dado fazem sombra; paredes e abóbada só recebem. Vale com qualidade "alta".
- **Chamas vivas** (`kit.lively`, também nos braseiros): a luz oscila e o ponto de luz treme alguns cm, e a sombra dança junto.
- **Arquitetura** (`src/scene/arch.ts`): cantaria de blocos grandes com **relevo de verdade** (cor e altura desenhadas juntas; a altura vira
  `bumpMap`: a quina de cada bloco pega a luz da tocha), lajes grandes e irregulares no chão (4,8 m por ladrilho), **abóbadas de aresta** em três
  tramos, dois **arcos de aduelas** nascendo de **colunas redondas** (plinto, toro, fuste com êntase, colarinho, equino, ábaco), paredes com
  espessura até o alto das lunetas. Peças estáticas juntadas por material (`kit.bake`, agora mantendo quem faz sombra).
- **Luz**: ambiente bem mais baixo e escuro (o salão vive das chamas); tochas mais fortes; uma **fresta alta** com grade na luneta do último tramo da
  parede direita traz a única luz fria (lua): cai em diagonal sobre a frase da porta (a escrita recebe luz) e as grades fazem sombra (`Room.shadowLight`).
  O feixe se lê pela poeira que flutua nele (um cone desenhado virava um bloco chapado na paleta).
- **História no lugar**: banco de pedra entre as colunas da direita com argolas de ferro na parede (os condenados esperavam ali); uma aduela caída do
  arco, com lascas, e uma gota que pinga da abóbada numa poça (o passo muda de som); caminho gasto da entrada à porta; fuligem e fumaça nas tochas;
  teias nos cantos altos do fundo.
- **Bugs de passagem corrigidos nesta sala**: a parede da porta e a da entrada têm espessura (`buildDoor`/`buildEntrance` ganharam `thick`,
  `wallMat`, `uvScale`): vistas de trás não somem mais e a laje da porta sobe para dentro da parede.
- Desempenho: ~500 chamadas de desenho com os braseiros acesos (antes ~350). Testado com Playwright (PC e celular emulado); não testado num celular real.

## 62. O braseiro em modelo 3D (prévia, pedido do Pedro)
O Pedro achou o braseiro feio e mandou um modelo do Sketchfab: **"Stone Column Brazier", de Amarveer, CC BY 4.0** (pode entrar no jogo, inclusive
vendido, com crédito: já está na tela de Créditos e em `public/audio/CREDITS.txt`). É o primeiro arquivo de modelo do jogo (até aqui tudo era código).
- **Tratamento** (`tools/braseiro_glb.py` → `public/models/braseiro.glb`, 240 KB; o original tinha 28 MB): sai a chama "de foto" (o jogo usa a
  própria chama em pixel, as brasas e a luz), as texturas de 2048 px viram 128 px (a densidade de pixel das paredes; 256 px não mudava nada na
  tela), musgo menos saturado, filtro "nearest", materiais Lambert com o relevo do mapa de normais. ~1.500 triângulos.
- **Medidas do puzzle intocadas** (`brazier.ts`): o topo da cesta fica em 1,1 m × escala (onde a tigela sempre esteve), as caixas de colisão, o
  soquete, o ponto de acender e a escala por tamanho (GRANDE/PEQUENO) são os mesmos; a base da coluna tem os mesmos 0,6 m do pé antigo. A chama
  e o carvão foram ajustados à cesta, que é menor que a tigela antiga.
- **Virou o padrão** (aprovado pelo Pedro): todos os braseiros do jogo usam o modelo; o antigo, de caixas, só com `?braseiro=antigo`. O modelo
  carrega à parte e entra em cada braseiro quando chega (`onBrazierModel`); nada do puzzle depende dele (colisão, soquete, altura da tigela e
  rótulos são os mesmos). Conferido: A Lousa, O Fio de Fogo, Os Apelidos, O Pano (o rótulo talhado no pedestal continua legível), O Fogo que
  Corre (puzzle resolvido), O Que a Casa Confirma (resolvido), os 18 verificadores e a passagem por todas as 24 salas.

## 63. Objetos de cena em modelo 3D: dois packs CC0, a vitrine e a Galeria com objetos (prévias, pedido do Pedro)
O Pedro pediu objetos de verdade para as salas. Achei e baixei dois packs gratuitos **CC0** (podem entrar no jogo, até vendido, sem crédito
obrigatório; o crédito está em `public/audio/CREDITS.txt`): **Fantasy Props MegaKit (Standard)**, de Quaternius (94 objetos em glTF, quatro texturas
"trim sheet" compartilhadas), e **Medieval Tavern Props Pack**, de System G6 (19 objetos num arquivo do Blender, exportados para .glb pelo Blender
instalado na sessão; os PNG tinham um bloco de cor com CRC errado, consertado). Descartados: KayKit e RgsDev (cartoon de cores chapadas).
- **Tratamento**: texturas reduzidas (256 px nas "trim sheets" da Quaternius, 128 px nas do System G6), filtro "nearest", materiais Lambert com o
  relevo do mapa de normais; nas da Quaternius, **menos saturação** e o **metal bem mais escuro** (eram feitas para material metálico e saíam
  brancas como giz). Malhas quantizadas. `src/scene/props.ts` carrega os packs, troca os materiais, normaliza cada objeto (pé em y = 0; o pack do
  System G6 não tem escala real, então cada objeto tem a sua altura em `T_HEIGHT`) e os põe nas salas sem esperar (`placeProp`).
- **A vitrine** (`?vitrine=1`, `rooms/vitrine.ts`): sala isolada, sem salvar, com os 113 objetos em 38 baias, cada uma diante de um muro com duas
  tochas com sombra. Usa o pack inteiro da Quaternius (`public/models/_vitrine/`, 5,7 MB, fora do repositório: só para escolher).
- **A Galeria dos Condenados com objetos** (`?objetos=1`, `rooms/respiro3.ts`): a vida de quem esperou ali. Barril, saco de palha, caixote e balde na
  entrada; a mesa dos condenados com banqueta, castiçal, livros, caneca e prato; velas acesas nos bancos (uma é a do Escrivão); uma prateleira com
  garrafas embaixo das marcas de giz; pote quebrado e inteiro; correntes no chão; um candelabro velho pendurado no meio; barris num suporte junto da
  porta. Tudo encostado nas paredes, fora do caminho, da passagem da câmara lateral, das folhas dela e dos desenhos; as tochas ganham sombra de
  verdade. Na branch ficam só os objetos usados (`public/models/props_q.glb`, 1,1 MB, e `props_t.glb`, 0,5 MB).
- Era prévia (`?objetos=1`); **virou padrão na Galeria em §65**, com os objetos refeitos em pequenas cenas e a arquitetura nova.
- **O que entra (decisão do Pedro: o jogo não é RPG)**: só objetos do dia a dia de quem viveu e esperou na Casa: móveis (bancos, banquetas,
  cadeiras, mesas, armários, estantes, camas), barris, caixotes, cestos, sacos, baldes, potes e vasos (inteiros e quebrados), canecas, pratos e
  talheres, velas e castiçais, candelabro, livros e pergaminhos, cordas, correntes e gaiola. **Fora**: armas, escudos, poções e garrafinhas,
  equipamento, boneco de treino, moedas, bolsas de dinheiro e baús de tesouro, chaves, ferramentas de ofício (bigorna, bancada, pedra de afiar),
  caldeirão, comida e barraca de feira; e o que imita a gramática dos puzzles: tochas e lanternas, estandartes e panos pendurados, lenha em brasa.
  Na Galeria, a prateleira trocou as garrafas por caneca, prato e pote.

## 64. O motor de luz: toda chama acende o seu pedaço da sala (pedido do Pedro: "a iluminação é o cerne")
- **Mais luzes de verdade**, pela qualidade (Configurações → Imagem): alta 12 luzes + 4 com sombra; média 10 + 2; baixa 6 + 0 (`BUDGET` em
  `scene.ts`; o número de luzes só muda quando a qualidade muda, então os shaders não recompilam ao trocar de sala). Cada luz tem alcance
  (`Emitter.range`, 11 m) e some suave até ele.
- **Sombra em toda tocha e todo braseiro** (`Emitter.shadow` agora vem ligado em `kit.torch`, `makeBrazier` e nas tochas das constelações): as
  mais perto do jogador ganham sombra de verdade. **Toda sala** passa a ter sombras: tudo que é sólido recebe; projeta o que tem volume (caixas,
  colunas, pedestais, objetos), não os planos (paredes antigas, chão, decalques, escritas), o transparente, o "aceso" (MeshBasic) e o que pede
  `userData.noShadow` (a tigela e o carvão do braseiro, o cabo e o suporte da tocha: senão a chama ganhava uma barra preta embaixo). Salas que
  decidem sozinhas marcam `group.userData.ownShadows` (A Lousa, o Vestíbulo).
- **Custo**: o mapa de sombra só é refeito quando a luz é nova ou quando o jogador ou o dado se mexem a menos de 10 m dela (parado, custo zero);
  rodízio de 2 mapas por quadro (alta) ou 1 (média). Medido na Galeria: parado, as mesmas ~290 chamadas de antes; andando, ~370 (alta), ~330
  (média), ~290 (baixa). As luzes com sombra não tremem de lugar (só de força), para não refazer o mapa a cada quadro.
- **O brilho de longe**: cada tocha tem uma mancha de luz na parede que só aparece enquanto ela está sem luz de verdade (`Emitter.lit`, escrito pelo
  motor) e apaga no escuro da Casa (`lightEnv.scale`): nenhuma tocha parece morta de longe, e a cal continua visível no escuro.

## 65. A Galeria dos Condenados como sala-modelo completa (cenógrafo, pedido do Pedro)
A sala 15 (`rooms/respiro3.ts`) é a primeira sala inteira na direção de arte nova (§61), com o motor de luz (§64) e os objetos (§63). Nada do
que o jogador precisa ver, alcançar ou acertar mudou: a câmara lateral (formato, frases a giz, lei talhada, braseiros, nicho), a passagem e a
inscrição sobre ela, as folhas 5 e 6 nos bancos, o Escrivão e a marca de giz, os desenhos (tamanhos, rosto, porta), as marcas de contagem, os
bancos, as tochas e a frase da porta ficam onde estavam. Testado: DOIS, TRÊS, UM abre o nicho da gema; o Escrivão some quando o jogador passa
do meio da galeria e deixa a marca de giz.
- **Arquitetura**: abóbadas de aresta em **cinco tramos** (nascem a 5,2 m, acima das marcas de giz e das tochas; o fecho a 7,6 m), separadas por
  **arcos de aduelas** que nascem de **mísulas** (pedras em balanço) no alto das paredes, em vez de colunas, para não tapar as paredes de giz.
  Paredes de **cantaria com relevo e espessura** (35 cm, por fora; a entrada e a porta também ganharam espessura); chão de lajes; a câmara do
  puzzle com a mesma pedra (planos com relevo, `reliefPlaneMat` em `arch.ts`). O dado bate no teto de verdade (a união dos dois berços de cada tramo).
- **Luz**: o teto chapado e a luz azul que vinha "de cima" saíram. A luz é das cinco tochas (cada uma com a sua sombra), das velas (fracas, sem
  sombra) e de uma **fresta alta** na luneta da direita: a lua entra em diagonal e cai no banco do Escrivão (a única luz fria; é a `shadowLight`
  da sala, com grades que fazem sombra, e a poeira flutua dentro do feixe, `beamMotes`). A sombra da fresta só se refaz quando algo se mexe
  embaixo dela (o jogador ou o dado no fundo da galeria; a cada 3 quadros enquanto o Escrivão escreve). Ambiente mais baixo (0x5c5c8a, 0,8).
- **Objetos em pequenas cenas** (só coisas do dia a dia; encostados nas paredes, nunca no caminho):
  1. *Onde alguém dormia* (esquerda, logo depois da entrada): a cama de solteiro, a banqueta de cabeceira com a vela acesa, a caneca no chão, o
     saco no pé da cama.
  2. *A mesa* (esquerda, antes da passagem da câmara): o saco **em cima da mesa**, a caneca, o prato, o castiçal de três velas aceso, uma banqueta
     puxada e outra caída, o balde embaixo.
  3. *A despensa* (direita, junto da entrada): barril com a caneca esquecida em cima, caixote com um saco em cima, balde.
  4. *A prateleira* (direita, no meio): caneca, prato, pote e uma vela; um cesto embaixo e um pote quebrado no chão.
  5. *As correntes* (direita, entre os bancos do fundo): argola na parede com os elos descendo, a corrente enrolada no chão e uma corda.
  6. *O lugar do Escrivão*: a vela dele (continua acesa depois que ele some) e o rolo, no banco.
  7. *Junto da porta*: o suporte com dois barris (direita); barril, pote e a sacola encostada (esquerda).
  E o candelabro velho, apagado, pendurado do fecho da abóbada do meio.
- **Custo**: os objetos parados são juntados numa malha por material quando os packs chegam (`bakeProps` em `props.ts`), e os arcos, mísulas e
  ferragens no `kit.bake`. Medido (PC e celular, qualidade alta, média de 20 quadros): entrada ~350, meio ~280, porta ~415 chamadas (a galeria
  antiga: ~290 / ~235 / ~340; o Vestíbulo novo passa de 700). `props_q.glb` ganhou cama, sacola, corda, pote, vela e balde de madeira (1,4 MB).
- Não testado em celular de verdade (só no navegador do computador em tamanho de celular).

## 66. Sombras mais realistas, a opção "Sombras" e a tocha em modelo 3D (cenógrafo, pedido do Pedro)
O Pedro pediu "caprichar mais nas sombras, dar ainda mais realismo", com uma opção no menu para diminuí-las se pesar no celular; e mandou um
modelo 3D para as tochas.
- **Configurações → Imagem → Sombras** (`Config.shadows`, separada da Qualidade, que continua cuidando de quantas luzes e do brilho):
  | nível | chamas com sombra | mapa | borda | luz principal da sala (fresta, nicho) | oclusão de ambiente |
  |---|---|---|---|---|---|
  | Altas (padrão no PC) | 4 | 512 | suave (PCF, raio 2,5) | sim, 1024 | 100% |
  | Médias (padrão no celular) | 2 | 256 | suave (raio 1,6) | sim, 512 | 85% |
  | Baixas | 1 | 256 | dura (filtro básico) | não | 70% |
  | Desligadas | 0 | — | — | não | não |
  A borda suave do three r187 gira as amostras por pixel; o pontilhado do pós-processo transforma esse ruído numa penumbra de pixel. Com o mapa
  maior, o desvio da sombra diminui e ela encosta no pé do objeto em vez de "descolar".
- **Oclusão de ambiente** (no pós-processo, `ambientOcc` em `scene.ts`): a luz que vem "de todo lado" chega menos nos cantos, embaixo da mesa e da
  cama, no pé dos objetos e entre as pedras. Oito amostras num disco de ~0,6 m, lidas da profundidade da cena (no centro do pixel), giradas pelo
  pontilhado. Quase não age no que a chama ilumina forte (a oclusão é da luz ambiente). Barata porque a imagem do jogo é pequena (~480 × 270).
  Para testes: `__mdd.exp('ao=-1')` mostra só a oclusão em cinza; `ao=1` volta.
- **Sombra de contato** embaixo de cada objeto de chão da Galeria (`kit.contact`, agora juntadas pelo `kit.bake` num desenho só em todas as salas).
- A Galeria ficou com menos luz de enchimento (ambiente 0,68 em vez de 0,8): as sombras das chamas ficam mais fundas.
- **A tocha** ("Medieval Wall Torch", de Kigha, Sketchfab, CC BY 4.0; crédito na tela de Créditos e em `public/audio/CREDITS.txt`): suporte de
  ferro com placa na parede, cabo de madeira inclinado e uma gaiola de ferro onde a chama do jogo entra. `tools/tocha_glb.py` junta os nós, multiplica
  a oclusão do próprio modelo na cor, reduz as texturas a 128 px e grava `public/models/tocha.glb` (81 KB). `models.ts` normaliza (placa na
  parede, alto da gaiola em y = 0, a gaiola a 0,26 m da parede) e `wallTorch` a põe em **toda tocha de parede** (`kit.torch` e as tochas dos
  puzzles, `makeTorch`), com a gaiola exatamente embaixo da chama de sempre: o ponto onde o dado acende as tochas dos puzzles não mudou. As tochas
  em pé (`stand`) continuam as de antes. A tocha não faz sombra (a chama ficaria com uma barra preta embaixo). Se o arquivo não carregar, volta a
  tocha de caixas.
- **Conserto: o "quadrado branco" no lugar da chama.** O primeiro quadro do jogo às vezes tinha o relógio NEGATIVO (o horário do quadro chegava
  antes do horário guardado), e o quadro da chama, calculado com o resto de uma divisão, virava um índice negativo: a chama ficava sem desenho e
  aparecia como um retângulo branco. Agora o passo do relógio nunca é negativo e toda chama usa `kit.frame(n)`, que nunca dá índice negativo.
- **Conserto: objetos que chegam depois** (modelos carregados à parte) entram na mesma camada de desenho da sala (`adoptLayers`); antes, eles
  continuavam sendo desenhados com a sala longe.

## 67. Varredura do cenógrafo na Biblioteca e nas portas

- **As paredes do Átrio** eram folhas de uma face só: vistas de dentro das alas, a parede sumia e o batente da passagem ficava boiando. Agora são
  pedra com 30 cm de espessura.
- **O nicho da gema da Sala de Aula** estava no mesmo lugar da lousa (c). Foi para a parede do lado do Átrio, de frente para ela. O segredo e a
  solução são os mesmos.
- **Tochas longe das escritas**: nas alas do Papel e da Aula, as tochas ficam na parede do lado do Átrio. Na Ala das Pedras, os murais abrem
  espaço para a tocha e as estantes ficam dos lados da passagem, sem tapar as placas do fundo.
- **A laje da porta some quando a porta abre de todo** (`buildDoor`, `kit.ts`). Lá em cima ela fica atrás da parede, mas aparecia por cima de
  paredes finas ou mais baixas que 5,5 m.
- **O roteiro visual dos capítulos**, da borda ao centro do dado, está em `DIRECAO_DE_ARTE.md` §9.
- **Ferramentas fora do jogo**: a prévia `?vitrine=bib` (estantes, velas, candelabro e candidatos a Escrivão animados; os modelos CC0 ficam em
  `public/models/_vitrine/`, fora do repositório) e a exportação do Escrivão para o Mixamo (`tools/escrivao_mixamo.ts` e `.py`).

### 67.1 A varredura das demais salas

Três ajudantes andaram pelas 24 salas procurando defeitos de cenário. Nenhum conserto muda solução, posição de braseiro, frase, lousa ou
soquete; os verificadores (`tools/verify_*.mjs`) continuam passando.

- **O fim do capítulo** (O Tribunal dos Rumores): a porta da última sala abria para um corredor que dava no vazio. Agora ela tem a luz de saída
  (`FireSpec.last`) e chegar ao fundo do corredor encerra o capítulo (`exitReached`).
- **Tochas de enfeite por cima das escritas.** Uma regra geral, no fim da montagem de cada sala (`kit.clearTorches`): toda tocha de parede que
  fica a menos de 2,2 m de uma tocha de constelação, a menos de 1,4 m de uma lousa ou a menos de 1,3 m de um braseiro é afastada pela parede;
  se não houver lugar, sai. Foram 29 tochas movidas e 3 tiradas, nas salas 3, 4, 7, 9, 16, 17, 19, 20, 22 e 23. As tochas que fazem parte de
  puzzle (constelações) não se mexem nunca.
- **A porta-lousa de A Lousa**: os lampiões de bronze ficam à frente da parede e subiam com a laje, passando por cima da frase
  «ACENDER ▢ BRASEIRO» e ficando à mostra lá em cima. Agora a porta-lousa some (a luz dela também) quando a laje começa a entrar na parede.
- **Salas já resolvidas ao carregar um jogo** (`skip()`): a grade do meio de A Lousa e a grade de O Que a Casa Confirma ficavam fechadas, e os
  pilares que sobem do chão ficavam embaixo. Quem carregava um jogo mais adiante e voltava dava com o caminho fechado. Agora tudo fica como
  depois de resolvido (`FireExtra.skip`).
- **A Galeria**: a verga da passagem da câmara era funda e alta demais e cobria, de baixo, a frase «ACENDER BRASA ORDEM» logo acima. Ficou mais
  fina e mais rasa. A poeira no feixe de lua ficou mais rala.
- **Os Banhos Secos**: as passagens das câmaras de banho eram só o recorte de duas folhas de parede. Ganharam batentes e verga de pedra lavrada.
- **Os Nichos e a Cisterna**: o teto do pátio tinha tijolos minúsculos (a escala da textura estava errada); a janela de grade mostrava a galeria
  de lá sem teto, e de perto via-se o vazio. Ganhou teto.
- **O Fio de Fogo**: a plaquinha do segredo e o soquete frio boiavam acima do parapeito. Ganharam um pé de pedra, sem sair do lugar.
- **Os Que Dizem o Mesmo**: as colunas do claustro atravessavam o telhado das galerias e subiam soltas no céu aberto. Agora param no telhado
  (`FireSpec.pillarH`).
- **A Antecâmara Fria**: a moldura vazia encostava na imposta do batente da porta; foi 4 cm para o lado, com o soquete.
- **Portas de parede grossa** (Vestíbulo e Galeria): o corredor atrás da porta começava dentro da espessura da parede, e as duas faces
  piscavam. A pedra-chave do arco também encostava na parede. Os dois ganharam folga.
- **Ficam para o Pedro decidir** (mexem perto de puzzle ou de circulação): os furos da tela de A Sombra aparecem também atrás; a moldura de
  A Sombra quase toca a pedra-chave; a frase da porta de Os Apelidos é mais larga que o trecho reto da parede; a frase da porta de A Memória da
  Casa fica escondida atrás do anexo C para quem entra; canaletas soltas no ar em O Fogo que Corre; o patamar sem parapeito em A Escadaria; um
  pilar no caminho em O Pano; a pedra-chave encostando no teto nas salas de 3 m; e o Vestíbulo ficou mais escuro que o mockup aprovado desde as
  sombras do §64.

## 68. O mouse no PC e o monitor ultrawide (pedido do Pedro, 3440×1440)

- **O mouse não ficava preso.** No PC, o olhar segue o mouse sem clicar porque o jogo pede ao navegador para prender o cursor (pointer lock).
  O navegador só aceita esse pedido logo depois de um clique ou tecla. O fim da transição de "Novo jogo" pedia sem clique, o navegador recusava,
  e o jogo tratava essa 1ª recusa como "este navegador não deixa": ficava no modo segurar e arrastar, com o cursor à vista, até recarregar a
  página.
- **Agora:**
  - uma recusa só mostra o aviso "Clique para jogar", e o próximo clique pede de novo;
  - "Novo jogo" já pede dentro do próprio clique;
  - o jogo só desiste depois de 3 recusas seguidas a cliques do jogador, se o mouse nunca chegou a ficar preso; se já ficou preso alguma vez,
    nunca desiste;
  - a mesma recusa chega duas vezes (pela promessa e pelo evento `pointerlockerror`) e conta uma vez só (`askLock` em `scene.ts`).
- **A tela larga dava zoom.** O campo de visão era fixo na horizontal (95°), então numa tela 21:9 a imagem ficava mais "perto": 49° na vertical,
  contra 63° numa tela 16:9.
  - Agora a vertical é a mesma de uma tela 16:9, e a tela larga mostra MAIS dos lados (Hor+): 63° na vertical e 111° na horizontal em 21:9.
  - Para não distorcer as bordas, a horizontal tem limite de 125° (32:9 fica com 57° na vertical).
  - No 16:9 e no celular nada muda.
- **A resolução** continua sendo a do pixel (cerca de 280 linhas no PC, `pixelLines`): a 1440 px de altura são 288 linhas, a mesma densidade de
  uma tela 1080p. Quem quiser mais definição usa Configurações → Imagem → Tamanho do pixel → Fino (360 linhas).

## 69. As 21 gemas, o fundo do caderno e a cena da gema (decidido com o Pedro)

- **Quantas.** São **21 gemas no jogo todo**, a soma das faces de um dado (1+2+3+4+5+6): os furos, os pontos do dado. Por capítulo: **3, 3, 3, 4,
  4, 4** (o capítulo 1 é o que tem menos). Registro em `src/story/gems.ts`; o caderno guarda as gemas por id, na ordem em que foram achadas
  (`diary.gems`, `diary.addGem`).
- **O capítulo 1** fica com três: a da **Cisterna** (sala 5, o reflexo na água), a da **Ala do Papel** (sala 11, os três livros de boato) e a da
  **constelação C6** (sala 21). Uma por terço do capítulo, cada uma de um tipo de segredo. Os outros **11 segredos** (que davam gema) continuam iguais,
  mas guardam **folhas arrancadas dela**, p8 a p18, escritas pelo `narrador` (`src/story/herpages.ts`; o caderno tem 18 folhas dela). O nicho
  (`makeGemNiche`, `firegrid.ts`) recebe o id do que guarda: `'pN'` é folha, o resto é gema; se o jogador já pegou, ele abre vazio.
- **O fundo do caderno.** No fim do caderno (depois das Notas, e no índice, "Gemas n/21") as folhas acabam: à esquerda a guarda solta (o papel vinho
  da contracapa, sem etiqueta, com a seta e o índice em ouro para voltar) e, à direita, a **parte dura da capa de trás**: uma placa de couro reta (o
  bloco de folhas da direita some) com o **dado aberto em cruz** talhado e **21 furos** com aro de latão (`drawGemBoard`, `book/bookart.ts`). A cruz
  é a planificação certa (1, 2, 6, 5 no meio; 3 e 4 nos braços; as faces opostas somam 7). As gemas enchem os furos **em ordem, não por sala**: a 1ª
  fecha a face 1; a 2ª e a 3ª, a face 2; da 4ª à 6ª, a face 3; e assim até a 21ª. Face completa ganha um fio de ouro e os sinos tocam.
- **A cena da gema** (`src/scene/gemscene.ts`), pedida pelo Pedro: ao pegar, a gema sai de onde estava e vem até perto dos olhos, girando, maior;
  brilha; encolhe um pouco e clareia; **estala e se desfaz num pó de luz pontilhado**; o caderno sai sozinho da bolsa, **aberto direto no fundo**; o pó
  corre em fio, por uma curva, até o próximo furo; a gema se refaz ali com um anel de luz; o caderno volta para a bolsa (e, da próxima vez que o
  jogador o abrir, abre na página onde ele tinha deixado). Tudo na cena do livro (o canvas em resolução cheia), com uma gema lapidada (coroa e ponta)
  no lugar do octaedro do nicho. **A 1ª vez é a cena inteira (~4,5 s); as outras, a mesma mais rápida (~2,5 s)**; qualquer toque ou tecla pula para o
  encaixe. Durante a cena o jogador fica parado, a mira some e os botões de toque do dado também (eles somem também com o caderno na mão).
- **Som** (só gravações e instrumentos reais): celesta subindo e o sino de vidro quando ela vem (`gemShine`); o vidro estalando em tom alto, um
  glockenspiel agudo e o ar levando o pó (`gemBreak`); um toque de latão e a harpa no encaixe (`gemSet`); os sinos tubulares quando uma face se
  completa (`gemFace`). O `sonoplasta` pode refinar.
- **Salvamento.** O resumo do espaço guarda `gems` (a tela de espaços mostra o número). Saves de antes não são convertidos (só o Pedro testa por
  enquanto).
- **O epílogo** das 21 (depois de qualquer um dos três finais; volta ao poço com a boca VAZIA lá em cima, decidido pelo Pedro; um New Game Plus fica
  para bem depois) e os **21 furos redondos** nos tetos estão no `HISTORIA.md`. A regra dos furos para a
  arte está no `DIRECAO_DE_ARTE.md` §9: só contam os furos REDONDOS de luz no teto; precisam ser exatamente 21 no jogo todo. Espalhados pelo
  `cenografo` no §72 (seis salas, uma face cada; as faces 5 e 6 ficam para o capítulo 2).
- **Conserto (visto pelo Pedro jogando): a cena era pulada no mesmo aperto que pegava a gema.** O E (ou o toque no AGIR do celular) começava a
  cena e, no mesmo instante, chegava também ao "pular cena" do jogo, que pulava direto para o encaixe (o caderno mal abria). Agora a cena só aceita
  pular depois de começar (0,35 s) e segurar a tecla não conta como aperto novo. Testado com a tecla E de verdade: antes, a cena durava um instante
  e o caderno não chegava a abrir; agora toca inteira.
- **Teste**: `window.__mdd.gem(id, primeira)` toca a cena com uma gema à frente dos olhos; `window.__mdd.gemState()`.

## 70. O Escrivão animado (cenógrafo, animações do Pedro no Mixamo)

- **O que é.** O mesmo Escrivão de `scribe.ts`, assado numa malha só (`tools/escrivao_mixamo.ts`), com o esqueleto e as animações que o Pedro fez no
  Mixamo: *Start Walking* (andar) e *Standing Torch Inspect Downward* (olhar para baixo). Arquivo: `public/models/escrivao.glb` (424 KB), refeito por
  `tools/escrivao_glb.py`. Código: `src/scene/scribeRig.ts`, com a mesma interface do de código (`Scribe`): as cenas não mudaram.
- **Onde aparece.** Na cena do poço (ele chega andando, se debruça na mureta, tira o dado do manto, estende o braço sobre o furo e solta) e na
  galeria vista pela janela de grade dos Nichos. (Na Galeria dos Condenados e no escritório da Biblioteca era o de código até a §114: hoje é
  o animado em todas as cenas.) `?escrivao=antigo` volta ao de código em tudo; enquanto o arquivo não chega, aparece o de código.
- **Como as animações viram a pose do jogo:**
  - **andar**: o *Start Walking* é a partida (parado → dois passos). O jogo recorta o ciclo estável (1,15 s a 2,48 s; hoje 1,067 s + 1,484 s, §78), costura o fim no começo
    (0,3 s) e tira o avanço da raiz (quem move o Escrivão é o jogo); o passo acompanha a velocidade pedida (a túnica no quadril e os braços junto do corpo: §81);
  - **debruçar**: a inclinação escolhe o quadro do *olhar para baixo* (0 = de pé, 1 = debruçado aos 1,78 s); parado debruçado, um vaivém lento
    até 2,35 s. A animação original segura uma tocha na mão esquerda: aqui essa mão fica sempre por código (junto do corpo, ou pousada na borda);
  - **mão direita** (às costas, para dentro do manto; estendida sobre o meio do poço, a 1 m do corpo e 1,5 m do chão, de onde o dado cai) e
    **cabeça** (giro somado) por código, com dois ossos (braço e antebraço);
  - **olhos**: os dois quadrados acesos e o halo, presos ao osso da cabeça, nas mesmas medidas do de código;
  - **pano**: Lambert com o brilho próprio de ~25% da cor, como o de código.
- **Consertos no caminho.** A tampa de trás do capuz saía cinza: no Escrivão de código ela não tem mapeamento de textura e o assado a pintava de
  branco. A textura foi repintada e a ferramenta não repete o erro. O mixer do three só reescreve um osso quando a animação muda: numa pose parada,
  o giro somado por código se acumulava (a cabeça virava para trás); agora os ossos mexidos voltam à pose da animação a cada quadro.
- **Prévia**: `?vitrine=escrivao` mostra os dois lado a lado (parado, andando, debruçado, erguendo o dado, e os dois girando). Para testar a cena do
  poço: `?titulo=0&intro=poco` (pula o acordar, sem o dado) e tentar abrir a porta.
- **Créditos**: tela de Créditos e `public/audio/CREDITS.txt` (Mixamo, Adobe).

## 71. Os móveis da Biblioteca (cenógrafo; o Pedro pediu que o cenógrafo escolhesse)

- **Escolhidos na vitrine** (`?vitrine=bib`): as estantes com livros velhos (Paul Wortmann, CC0; as 4 versões), o atril, os livros, a pilha e o
  pergaminho da Quaternius (CC0), as velas da AnyRPG (CC0) e o candelabro de chão de Marco Antonio Meireles Carvalho (domínio público, com o crédito
  pedido). Ficaram de fora a estante e a prateleira em arco da Quaternius (outro estilo) e os lustres. Arquivo: `public/models/props_bib.glb`
  (590 KB), montado por `tools/biblioteca_glb.mjs` (sem os mapas de relevo, texturas WebP de até 256 px).
- **Onde ficaram:**
  - **Ala do Papel**: duas estantes em cada parede dos lados, no lugar das lombadas pintadas. A parede do fundo continua só com os seis livros que
    mentem e o nicho;
  - **Átrio**: em cada parede, dois pares de estantes entre as passagens, com um atril no meio (embaixo da tocha alta), longe das lamparinas de
    parede da constelação;
  - **mesas de leitura**: um objeto pequeno em CADA uma (pilha, livro fechado ou pergaminho), na ponta longe da lamparina. Nenhuma mesa se destaca,
    porque as mesas são as casas da constelação C-Bib;
  - **escritório do Escrivão** (atrás da grade): uma estante, o candelabro num canto, uma pilha de livros e velas na mesa e na estante onde ele
    escreve.
- **O que não entrou, de propósito:** chama nova fora do escritório. No Átrio, na Aula e na Ala do Papel, acender é o puzzle (as lamparinas da
  constelação, as lousas, os livros que queimam); uma vela acesa ali seria uma pista falsa. As velas e o candelabro do escritório estão apagados.
- Estantes: 1,9 m de altura, o fundo achatado para 45 cm (o modelo tem 70), com colisão para o jogador e o dado. A madeira, muito escura, ganhou
  um pouco de cor e um brilho próprio fraco, para se ler no canto escuro do Átrio. Todos os objetos viram poucas malhas (`bakeProps`).

## 72. Os 21 furos espalhados (cenógrafo; tarefa do §69)

- **A regra** (decidida pelo Pedro, `HISTORIA.md` e `DIRECAO_DE_ARTE.md` §9): exatamente 21 furos REDONDOS de luz nos tetos do jogo, os pontos do
  dado; o Poço é o do UM; quase todos nos capítulos 1 e 2, nenhum do 3 em diante. Frestas, janelas, pátios e o claustro não contam.
- **Como ficaram: seis salas, cada uma com os furos no desenho de uma face** (1+2+3+4+5+6 = 21). Casa com a folha p7 dela ("buracos redondos no
  teto, sempre um, dois...") sem mudar texto nenhum, e o jogador atento pode notar o padrão:

  | Face | Furos | Sala | Onde |
  |---|---|---|---|
  | 1 | 1 | O Poço (sala 1) | o próprio poço |
  | 2 | 2 | A Biblioteca (sala 11) | em diagonal, cada um em cima de um cruzamento dos corredores entre as mesas (antes era um óculo só, no meio) |
  | 3 | 3 | Os Nichos e a Cisterna (sala 5) | em diagonal, o do meio em cima da cisterna (antes era só esse) |
  | 4 | 4 | Os Banhos Secos (sala 9) | em quadrado, na metade oeste, em cima do corredor entre a piscina rasa e a média (antes não havia) |
  | 5 e 6 | 11 | capítulo 2 | ainda não existe ("furos mais estreitos e raros") |

- **Puzzles**: nenhum furo ilumina o que é de puzzle.
  - Na Biblioteca, a luz cai igual entre quatro mesas, porque as mesas são as casas da constelação C-Bib.
  - Nos Banhos, os furos ficam longe da piscina funda: os quatro braseiros de lá, em quadrado, são o puzzle de "exatamente DOIS", e quatro luzes ao
    lado deles seriam uma pista falsa.
  - Na Cisterna, os dos lados ficam a mais de 2 m dos braseiros dos cantos.
- **A mesma cara** (`src/scene/skyhole.ts`): o furo redondo (raio 1,2 m, o do Poço) com um aro de pedra lavrada, um tubo curto de alvenaria, o céu
  claro lá em cima, uma luz fria e a poeira caindo no facho. O Poço ganhou o mesmo aro (`holeRim`). O cone de luz aditivo do Poço não foi copiado:
  com o teto alto e visto de lado, ele virava uma coluna cinza sólida no pixel.
- **Quem mexer** numa sala com furo, ou fizer as do capítulo 2, atualiza esta tabela e o comentário do topo de `skyhole.ts`.
- **Substituído pelo §73** (decidido com o Pedro): os desenhos de face no teto de uma sala só entregam fácil demais que a Casa fica dentro de um
  dado. No §73 cada furo fica solto, num teto de uma sala, e as faces só aparecem no mapa. Desde o passo 4 do §73 (feito), o código segue o §73.

## 73. O level design novo: a planta do capítulo 1 (proposta, Etapa 1; pedido do Pedro)

- **O problema** (Pedro): o mundo era uma fila. Toda sala tinha a entrada na frente e a porta no meio do fundo, a próxima ficava logo atrás e o
  jogador "sempre ia para a frente": sem virar, sem porta de lado, sem bifurcação, sem atalho de volta. O mapa do caderno era uma "cobra"
  automática, com as salas do mesmo tamanho.
- **O que fica:** o caminho continua sendo uma progressão só, na ordem da história (nada de escolher a ordem das salas). O que muda é a FORMA:
  - o caminho vira, sobe e desce;
  - as salas são giradas e algumas portas e entradas vão para as paredes dos lados;
  - os corredores têm cotovelo;
  - há desvios opcionais e atalhos secretos de volta (fechados agora, para abrir depois);
  - o mapa segue o 3D exatamente (ele vai sair das posições reais das salas).
- **A planta proposta** (`tools/planta/planta_cap1.py`; dados de cada sala em `tools/planta/salas.json`):
  - **térreo:** uma espiral em volta da Biblioteca, que vira o centro. Começa no Poço (sudoeste), sobe pelo oeste (Vestíbulo, Lousa, Fio),
    passa pela Cisterna (noroeste), corre pelo norte (Casa Escreve, Chama Curta), desce pelo leste (Confirma, Banhos) e entra no centro (Pano,
    Biblioteca). Os Apelidos e a Ponte ficam no miolo do leste; a Ponte desce o fosso até o subsolo;
  - **subsolo** (8 m abaixo): outra volta, por baixo (Boato Verdadeiro, Galeria, Sombra, Escuro, Lei Pequena), até a Escadaria;
  - **o reencontro:** a Escadaria sai na passarela alta do Átrio da Biblioteca, aquela "sem acesso: as escadas desabaram". O jogador vê de cima
    onde já esteve, e uma ponte alta leva às últimas salas;
  - **as últimas salas** (2,5 m acima do térreo), em cata-vento em volta do claustro (21): Fogo que Corre, Antecâmara, Memória, Tribunal;
  - **atalho:** do Tribunal ao Poço (secreto, fechado);
  - **desvios opcionais:** dois lugares para salas pequenas de segredo, um ao norte da Chama Curta e outro no subsolo, ao lado da Galeria.
    Continuam os desvios que já existem dentro das salas (alas e escritório da Biblioteca, câmaras dos Banhos, galeria da Cisterna, anexos da
    Memória, câmara da Galeria).
- **Os furos** (substitui o desenho por sala do §72): 21 no total, um por sala, soltos no teto. No mapa, os de cada grupo formam uma face. A
  divisão pelos capítulos foi decidida com o Pedro: o código atravessa o jogo inteiro (5 ou mais capítulos, 6 a 8 horas), um desenho novo por
  capítulo depois do primeiro:

  | Capítulo | Faces | Furos | Onde (no capítulo 1) |
  |---|---|---|---|
  | 1 | 1, 2 e 3 | 6 | 1: o Poço; 2: o Fio e a Lousa (diagonal curta); 3: a Cisterna, a Biblioteca e os Banhos (diagonal longa, a Biblioteca no meio) |
  | 2 | 4 | 4 | |
  | 3 | 5 | 5 | |
  | 4 | 6 | 6 | |
  | 5 em diante (o centro) | — | 0 | |

  - O capítulo 1 ensina: quem olha o mapa vê "1, 2, 3". Cada capítulo seguinte traz um desenho a mais, maior e mais difícil de enxergar.
  - Nos capítulos fundos, o furo continua redondo, com o mesmo aro, mas vira um poço comprido e estreito, com um céu pequeno lá em cima (menos
    luz de fora, como pede a descida para o centro do dado).
  - No capítulo 1, o subsolo e as salas do claustro não têm furo. Assim, nenhuma sala com cal (que só aparece no escuro de punição) tem céu claro.
- **As etapas:**
  1. esta planta;
  2. o motor (salas com posição e giro, portas que dizem para onde levam, sala achada pela posição no plano, mapa gerado do 3D, salvamento
     pelo nome da sala);
  3. as portas de lado e os corredores com cotovelo e escada, mexendo em puzzle só onde for preciso, com verificador e `PUZZLES.md`;
  4. os furos;
  5. o teste completo.
- **Passo 2, feito (o motor):**
  - **onde cada sala fica:** `src/scene/place.ts`. Cada sala continua construída nas coordenadas dela; o motor a põe no mundo com uma
    posição e um giro em quartos de volta (`Place`). Toda conversão entre o mundo e a sala passa por ele: posição, direção, ângulo de olhar,
    retângulos de colisão, a mira, o dado (posição e velocidade), as escritas (a normal também gira), o giz, as luzes e as cenas. O Poço fica
    sempre na origem e sem giro (a abertura e a tela inicial contam com isso);
  - **em que sala está um ponto:** `roomAt`, pela caixa da sala nas coordenadas dela (entre a entrada e o fim do corredor da porta, dentro da
    largura e da altura dela). Duas salas no mesmo ponto, uma por cima da outra: fica a do jogador;
  - **os corredores de ligação:** `src/scene/connector.ts`. Quando a entrada da próxima sala não fica na ponta do corredor da porta, o motor
    completa o caminho com um corredor de pedra do mesmo corte (1,9 m × 2,65 m): reto, em L, em Z ou em U, sempre em ângulo reto. Ele
    sai reto da porta, vira e chega reto (2 m) na entrada. Ele tem chão, teto, paredes e colisão, e pertence à sala da porta. A regra do
    caminho é a mesma da ferramenta da planta;
  - **a planta é a fonte:** `tools/planta/planta_cap1.py` grava `src/scene/planta.json` (a origem e o giro de cada sala, pelo nome) e o
    desenho. Ela também alinha sozinha as salas quase alinhadas (um degrau de lado de menos de 1,5 m num corredor fica feio) e avisa salas
    sobrepostas e corredores que atravessam salas. A altura de cada sala continua saindo da anterior (porta de saída = entrada da seguinte);
  - **`?planta=1`** (até o passo 3; hoje a planta é o padrão e `?planta=0` volta à fila): monta o mundo pela planta (prévia). Sem isso, o mundo continua em fila, idêntico ao de antes (conferido sala por sala:
    posições e imagens iguais). A prévia só fica certa no passo 3: hoje as salas ainda só têm a porta do fundo e a entrada da frente, então
    onde a planta pede porta de lado o corredor dá voltas ou atravessa a sala;
  - **o mapa do caderno sai do 3D** (com `?planta=1`): cada sala é a caixa dela, no lugar dela; cada corredor, o caminho dele, da porta à
    entrada. O mapa fica deitado nas duas páginas, com o norte do mundo para a direita. Tem dois andares, o térreo (com o claustro) e o
    subsolo (abas T e S), e o fosso e a Escadaria aparecem nos dois. Sem a planta, o mapa em cobra de antes;
  - **o salvamento** grava a posição E o ângulo locais à sala (e acha a sala pelo nome): o jogo salvo continua valendo quando a sala muda de
    lugar ou de giro;
  - **testes:** `__mdd.placeIn(sala, x, z, ângulo, inclinação)` (ponto local da sala), `__mdd.connectors()` e `__mdd.mapImage(andar)` (o mapa
    com tudo visitado). A sala 20 foi 4,6 m para o oeste na planta (o corredor dos Banhos ao Pano passava por baixo dela).
- **Passo 3, feito (as portas de lado):**
  - **portas e entradas em qualquer parede** (`kit.ts`: `doorFrame`/`entryFrame`). A porta e a entrada de sempre são montadas num QUADRO: a
    origem no meio do vão, girado para a parede escolhida (fundo, esquerda ou direita; a entrada: frente, esquerda ou direita) e em qualquer ponto
    dela. Elas devolvem onde ficaram (`door.exit`, `entrance.entry`), e a sala passa isso ao motor (`Room.exit`/`entry`). O casco comum
    (`roomShell`) e o construtor das salas de fogo (`fire.ts`) fazem isso sozinhos: a parede do lado ganha a peça da porta e o fundo fica liso.
    O rodapé e a faixa de sombra das paredes deixam o vão; há batente para parede do lado (`batenteX`);
  - **a sala pergunta à planta** de que parede sai (`plan.ts`, `planDoors`), e a ferramenta da planta usa o lugar de verdade de cada porta
    (o jogo o exporta para `tools/planta/salas.json`);
  - **o que mudou em cada sala** (nenhuma solução mudou; os verificadores passam):
    - **A Lousa:** a porta-lousa (os nove pontinhos de bronze) foi para a **parede esquerda, perto do fundo**. A frase «ACENDER ▢ BRASEIRO» fica no
      meio do fundo (na parede do lado a abóbada começa a 3 m e a cobriria). O braseiro do meio da parede esquerda (que ficaria na frente da
      porta) foi para o meio do fundo: os três da frente ficam em fila embaixo da frase. A conta continua QUATRO, com o do nicho atrás de quem entra;
    - **O Vestíbulo:** a saída fica na **parede direita, no 1º tramo** (logo à direita de quem entra). No fundo, ela cairia em cima de um braseiro
      do «ACENDER DOIS» e embaixo da fresta. A tocha da direita foi para perto da entrada. O fundo ficou inteiro, com a frase;
    - **Os Nichos e a Cisterna:** entra-se pela **parede direita da 1ª célula** do corredor (a frente dela virou parede);
    - **Os Banhos:** a saída fica na **parede direita**, no chão do salão, entre a coluna e a piscina funda (a piscina funda é o puzzle; a porta
      não podia dar na beirada estreita dela). Uma tocha deslizou;
    - **A Antecâmara:** a saída fica na parede direita, perto da frente, com a moldura no canto do fundo ao lado dela;
    - **A Memória:** a saída fica na parede direita, no **canto do fundo, fora da câmara B** (onde estão as frases e a tocha da câmara);
    - **A Escadaria:** uma **galeria estreita no alto**, no nível do patamar alto, corre ao longo da parede esquerda (por cima do lance B e do
      patamar da frente) até a frente, e a porta fica nela, de lado. A mureta da galeria só barra quem está nela (motor: obstáculo com
      **altura de pé**, o 6º número do retângulo), e quem sobe pelo lance B passa livre por baixo. A porta dos seis pontos continua no patamar alto;
    - **A Biblioteca e a ponte:** a porta da Escadaria dá direto num **vão em arco no fundo da passarela baixa da esquerda** do Átrio. As
      passarelas baixas desceram de 4,6 para 4,0 m (a altura da saída da Escadaria), e o lance quebrado pendurado ficou embaixo delas. O
      jogador anda a passarela inteira, vendo de cima as mesas por onde passou, e sai por um **vão igual na frente**. De lá, uma **ponte**
      (corredor alto, 2,5 m acima do térreo) segue 15 m e vira até a entrada do Fogo que Corre. No motor, é um corredor de ligação com um
      **trecho aberto** (`planta.json`: `pontes`): no trecho aberto não há paredes (são as da Biblioteca), só o chão e um parapeito que barra
      quem está na passarela. A Biblioteca fica desenhada enquanto o jogador está no caminho;
    - **A Chama Curta e o Fogo que Corre** ficaram com a porta de sempre: na Chama Curta, a porta do lado cairia na frente do braseiro MÉDIO
      (do puzzle); a planta mudou em volta deles;
  - **a planta reorganizada** (a mesma espiral; as salas andaram alguns metros): com o corredor de verdade da porta (3,2 m) e a chegada reta (2 m),
    algumas salas estavam perto demais (os Apelidos e a Ponte, as salas do claustro) e alguns corredores voltavam para trás. O claustro foi
    alinhado embaixo do Fogo que Corre; a Escadaria foi para o norte da Biblioteca, alinhada com a passarela; a Cisterna, a Casa Escreve, a
    Lousa e o Fio andaram um pouco;
  - **o motor:** paredes de uma sala que fica embaixo (ou em cima) de outra não contam acima do teto dela (o subsolo fica embaixo da passarela);
    a regra do caminho põe a volta na ponta do corredor da porta quando o espaço é curto e nunca faz trecho torto;
  - **a ferramenta da planta** avisa: salas sobrepostas, corredor (com as paredes) encostando em sala, corredor que volta para trás, porta
    encostada demais na entrada seguinte; e alinha sozinha o que ficou quase alinhado (até 2 m);
  - **testes:** `__mdd.paths()` (cada ligação no mundo), `__mdd.look(ângulo, inclinação)`, `__mdd.rectsNear(x, z)` e a travessia (andar de cada
    porta, pelo corredor, até dentro da sala seguinte);
  - **a planta nova é o padrão.** `?planta=0` volta à fila antiga (para comparar; o jogo salvo vale nas duas, porque a posição é gravada
    dentro da sala). O que ainda é do passo 2 e vale aqui: o mapa sai do 3D; as salas que não são um retângulo (a Cisterna, a Biblioteca, os
    Banhos) aparecem no mapa com a forma de verdade (`Room.mapRects`: os retângulos do chão, nas coordenadas da sala).
- **Passo 4, feito (os furos do capítulo 1):** um furo por sala, solto no teto, em seis salas; o desenho das faces só aparece no MAPA do caderno,
  que marca cada furo (um círculo pequeno de tinta com o céu claro dentro, do tamanho do furo com o aro; `Room.skyHoles`, `drawHoles` em
  `pages.ts`). Os da Biblioteca (eram 2), da Cisterna (3) e dos Banhos (4) do §72 viraram um só em cada; o Fio e a Lousa ganharam o seu.

  | Face | Sala | Onde (na sala) | Por quê |
  |---|---|---|---|
  | 1 | O Poço | o próprio poço | sozinho no canto do mapa |
  | 2 | A Lousa | no meio da abóbada, entre as duas colunas, no lugar do arco de reforço do meio | a luz cai no chão do meio, longe das lousas, da porta-lousa e dos braseiros |
  | 2 | O Fio de Fogo | na frente, à esquerda de quem entra, em cima do pé da escada que sobe | longe dos nove braseiros do chão (luz em cima de um deles seria pista falsa) e das lousas do balcão |
  | 3 | Os Nichos e a Cisterna | em cima da boca da cisterna (15 cm a leste e 70 cm ao norte do centro) | |
  | 3 | A Biblioteca | na frente, à direita de quem entra, a mais de 6 m das mesas | as mesas são as casas da constelação C-Bib; a luz desce rente ao parapeito das passarelas, sem tocá-las |
  | 3 | Os Banhos Secos | no fundo, à direita de quem desce, ao lado da coluna e da câmara do leste | a ~5 m dos braseiros da piscina funda (o puzzle de "exatamente DOIS") |

  - **A face 3 é uma diagonal exata:** 45° no mapa, 29,4 m entre um furo e o outro, a Biblioteca no meio. Ela atravessa o mapa inteiro, do
    noroeste ao sudeste, passando pelo centro da espiral.
  - **A face 2 ficou um par lado a lado, não em diagonal.** Com a planta de hoje, o Fio fica quase em cima da Lousa no mapa. Em diagonal no
    sentido da face 3 o par não cabe (a inclinação máxima seria 12°). No outro sentido cabe (até ~40°), mas aí o Poço, a Lousa e o Fio ficam em fila
    e com o mesmo espaço entre si, e os três leriam como um "3". Lado a lado, o par fica mais perto um do outro (15 m) do que do Poço (24 m).
    Para uma diagonal de verdade, o Fio teria de andar uns 15 m para o oeste na planta (corredores e travessia de novo): fica como opção.
  - **A Lousa** tem abóbada baixa: o furo vaza a abóbada (o shader descarta o que cai dentro do círculo, visto de cima), o arco de reforço do meio
    não é feito, e o aro, o lábio e a boca do tubo acompanham a curva (`skyHole(..., { ceil })`). O teto plano do casco ganhou o furo também
    (`roomShell({ skyHoles })`).
  - **"Aqui" por fora da sala** (pedido do Pedro): o quadradinho vermelho de dentro da sala saiu. Agora a sala atual fica com o amarelo mais
    forte e, do lado de fora, num pedaço vazio do papel, vem escrito em vermelho «aqui» (uma palavra só: o «você está / aqui» em duas linhas
    tomava mais papel do que muitas salas), com uma seta CURVA curta até a sala (a seta reta é palavra da língua da Casa, `INTERFACE.md` §6). O
    lugar é o mais perto da sala onde a palavra fica só em papel (sem cobrir sala, corredor nem a dobra do livro); nas salas do miolo a seta cruza
    um corredor. O «aqui» **pisca devagar** (aceso 1,2 s, apagado 0,5 s) com o caderno aberto no mapa: o vermelho é também uma caneta do jogador,
    e o que pisca é do caderno, não dele (`placeHereNote`/`paintHereNote` em `pages.ts`; o piscar em `book3d.ts`, `view.hereOff`). Conferido nas 24
    salas, nos dois andares, e no caderno aberto de verdade.
  - **Teste:** `__mdd.skyHoles()` (os furos no mundo).
- **Passo 5, feito (o teste completo do capítulo 1, com a planta nova):**
  - **corredores e portas:** as 23 ligações, andando de dentro de cada sala, pela porta e pelo corredor, até dentro da seguinte, com uma foto em
    cada ponto (a porta, o fim do corredor da porta, cada curva, a chegada e a entrada vista de dentro). Nenhum buraco, luz vazando ou peça
    boiando; todas passam (a da Escadaria pela passarela e pela ponte);
  - **jogada contínua:** uma sessão só, do Poço ao Tribunal, pelas portas, no PC (1280×720) e no celular (844×390): as 24 salas, nenhum erro,
    a memória igual do começo ao fim (sem vazamento), e o **salvamento automático** gravando cada sala ao entrar;
  - **salvar e carregar de verdade:** numa sala girada (volta no lugar, a 5 cm, do empurrão de parede) e na ponte alta depois da passarela
    (volta lá em cima, na altura certa, sem cair);
  - **puzzles:** A Lousa (a única sala em que peças do puzzle mudaram de lugar) resolvida dentro do jogo; nas outras só a porta mudou de
    parede, e ela abre pelo mesmo caminho do código quando o puzzle é resolvido; os verificadores passam;
  - **atenção para testes:** `?intro=0` DESLIGA o salvamento (de propósito: testes não gravam no espaço). Para testar salvar e carregar, semeie o
    espaço (`mdd-slot1-meta`/`-progress` com a bandeira `intro`) e abra só com `?titulo=0`. (O teste de salvar do passo 3 usava `?intro=0` e,
    por isso, não provava nada; refeito aqui.)
  - **o mais pesado** (chamadas de desenho, com as salas vizinhas e as sombras): Os Apelidos (~700 no PC, ~790 no celular), A Biblioteca e O Fogo
    que Corre (~690 no PC), A Lousa (~620). Os quadros por segundo do teste não valem para aparelho de verdade (o navegador do teste desenha sem
    placa de vídeo), mas mostram quais salas pesam mais, se algum celular engasgar.

## 74. O dado no braseiro 3D e o caderno que pula de parte em parte (pedidos do Pedro)

- **Posicionar o dado no braseiro.** Com o braseiro em modelo 3D (§62) o "posicionar" deixou de funcionar: o dado só assenta num braseiro quando a
  mira bate numa SUPERFÍCIE dele, e o braseiro de caixas era superfície; o modelo não. A mira atravessava a coluna: mirando na cesta ou no meio da
  coluna o dado nem saía da mão ("longe demais"); mirando embaixo ele ia para o chão, atrás. Agora cada braseiro em modelo tem um cilindro
  INVISÍVEL do tamanho dele que recebe a mira (`aimOnly`, o giz não risca nele), e mirar em qualquer altura dele assenta o dado no centro, em cima da
  cesta (`placeDie`, `userData.socket`). Testado mirando na cesta, no meio, na base, de lado e de perto.
- **A colisão segue o desenho** (`brazier.ts`). Medido do arquivo: a coluna tem uns 22 cm de raio no fuste, um pouco mais na base e no capitel, e a
  cesta 18 cm. Antes eram os dois blocos do braseiro de caixas (o de cima com 42 cm de meia largura): o jogador e o dado batiam no ar em volta da
  cesta. Agora são quatro: base (30 cm, até 0,18 m), fuste (20 cm, até 0,8 m), capitel (26 cm, até 0,9 m) e cesta (18 cm, até 1,1 m, onde o dado
  repousa). O ponto onde o dado acende (a tigela, 1,15 m) não mudou. O braseiro antigo (`?braseiro=antigo`) continua com as caixas dele.
- **O caderno pula de parte em parte de uma vez.** Antes, escolher uma parte no índice (ou voltar ao índice pela setinha) virava as folhas uma por
  uma até lá: do fundo (Gemas) ao índice eram mais de quinze viradas. Agora:
  - as setas, a roda e o canto da folha viram **uma página** (como antes);
  - um pulo maior vira **um maço de folhas de uma vez**, em leque (até 5 folhas saindo uma atrás da outra, ~0,7 s no total): a primeira folha leva a
    página de onde se sai, a última traz a página aonde se chega, as do meio são papel em branco. Vale para qualquer pulo (índice, voltar ao índice,
    o modo guiado indo até BRASEIRO).
  - No modo guiado, uma parte só conta como vista quando o caderno PARA nela (antes, passar por ela virando conta).

## 75. O tutorial do caderno, parte por parte (pedido do Pedro)

O tutorial de antes abria no relato dela e depois soltava o jogador no índice para "ver tudo", com um pensamento curto por parte: não dizia o que
fazer, e o jogador tinha de adivinhar que precisava passar por todas as partes. Agora (`book3d.ts`, `tut`):
- **Começa no índice.** O personagem: "Escrito à mão. Dividido em partes." · "Vou ver uma por uma." (ele ainda NÃO sabe de quem é o caderno:
  nada diz "ela" antes da leitura, e a 1ª linha do índice se chama "Folhas")
- **A parte da vez pisca em ouro** no índice (`View.guide`/`blink`, `guideFrame` em `pages.ts`). Só ela responde; tocar em outra linha dá só o
  "plim". O jogador não folheia por conta própria enquanto o tutorial dura (setas, roda e teclas esperam).
- **Em cada parte o personagem diz o que é e o que dá para fazer**, com as palavras dele (aqui ele fala um pouco mais que no resto do jogo, §48;
  é ele quem ensina o caderno):
  - **Folhas → Dela:** o relato, que agora diz "Dizem que estou condenada." no alto da 2ª página; é LENDO que ele descobre ("A letra não é
    minha." · "É de uma mulher. Condenada." · "Ela também acordou embaixo da luz." · "E parou no meio."), e a linha do índice vira "Dela"
    (`diary.knowHer`, `HER_ROW_BEFORE`; correção pedida pelo Pedro: antes ele dizia "o caderno dela" antes de ler qualquer coisa); vira para as folhas arrancadas
    ("Faltam folhas. Arrancadas." · "Se eu achar alguma, ponho de volta no lugar.").
  - **Símbolos:** vai até BRASEIRO ("Os símbolos das paredes. Os que eu já vi estão aqui." · "Ela anotava o que achava que eram. Se anotava, era
    importante." · "Este ela não sabia. E eu, o que acho que é?"). **Tarefa:** o campo embaixo do "?" dela abre e pisca até ele escrever e sair do
    campo ("Anotado. Se eu entender melhor, mudo depois.").
  - **Faces:** "As faces do dado. Só duas têm nome, por enquanto."
  - **Textos:** "Aqui ficam as frases inteiras, quando eu achar alguma."
  - **Mapa:** "Um mapa de onde eu passei. Ele se desenha sozinho." · "Dá para riscar nele. Vou marcar alguma coisa." **Tarefa:** o mapa pisca até
    ele riscar ("Assim eu lembro. Dá para carimbar os símbolos também.").
  - **Notas:** "Folhas em branco. Posso anotar o que eu achar importante."
  - **Gemas** (o fundo): "No fundo, uma cruz cheia de furos. Vazios."
- **Depois de cada parte o caderno volta sozinho ao índice** (num maço, §74) e a próxima pisca.
- **No fim:** "Vou anotar tudo, como ela.", e "Guardar" pisca (e o botão do caderno, no celular). Só então o caderno guarda; tentar antes: "Ainda
  não. Falta ver o resto."
- **Um toque (ou Espaço/Enter) passa o pensamento** na hora, sem esperar ele sumir sozinho.
- Testado no PC e no celular emulado, do começo ao fim (as sete partes, o toque errado ignorado, a anotação salva, o caderno guardado).
- Teste: `window.__mdd.bookTutorial()` abre o caderno como na 1ª vez; `bookTut()` diz em que ponto o tutorial está.

## 76. O caderno à vista, a vida dos corredores e a Lousa (cenógrafo, pedidos do Pedro)

- **O caderno da sala 2 fica exposto** (`rooms/vestibulo.ts`). Antes ele ficava no escuro, ao pé da coluna esquerda, e só aparecia (e só podia ser
  pego) com o 1º braseiro aceso; aí o dado já falava dele e o jogador, lá no fundo, nem tinha chance de pegá-lo antes. Agora ele está **caído no
  meio do chão do primeiro tramo**, logo depois da entrada, um pouco à esquerda do caminho (à direita, o dado da mão o tapava), entre as duas
  tochas: quem entra o vê embaixo, no meio da tela, e **já pode pegá-lo**, antes de acender qualquer coisa. O dado só fala dele («VOCÊ VER LIVRO»,
  «VOCÊ PEGAR LIVRO», olhando para ele) se o jogador **passar direto** para dentro do salão (além do 1º par de colunas) ou **acender um braseiro**
  sem pegá-lo. A porta continua só abrindo com o caderno pego. Testado no PC e no celular: visível ao entrar, "Pegar o caderno" e a bandeira
  `caderno`; o dado chama quem passa direto.
- **A vida dos corredores de ligação** (`connector.ts`, `decorate`). Os corredores compridos ficavam escuros, lisos e iguais. Agora, só com pedra e
  marca (sem luz nova: chama é coisa de puzzle, e o corredor não entra no rodízio de luzes) e nada no caminho:
  - **arcos de reforço** de pedra lavrada a cada 3 m (pilastra nas duas paredes e cinta no teto), como na Lousa: dão ritmo e profundidade;
  - o **chão gasto** no meio, por onde se passa;
  - **manchas de umidade** nas paredes, entre os arcos, e **musgo** no pé delas (mais no subsolo);
  - **entulho** no canto de fora de cada curva (fora do caminho) e, às vezes, **teia** no canto de cima;
  - **pedras soltas** pequenas junto da parede;
  - em uns 4 de cada 10 corredores, os **riscos de giz** de alguém contando os dias (a mesma marca da Lousa).
  Tudo sai de um sorteio fixo por corredor (igual toda vez).
- **A Lousa: o print do Pedro era de uma versão antiga** (com os cinco botões no canto e o aviso "AVISTADO – anotado no diário"). Na versão atual,
  aquele canto (a lousa secreta do CINCO, a pedra do soquete frio, o nicho da folha e a porta-lousa, na parede esquerda) está separado, sem nada
  por cima de nada (conferido de vários ângulos, no celular). Os riscos cor-de-rosa que aparecem na porta-lousa olhando de lado são a **mira de
  fogo** (o desenho da mira muda quando ela aponta para algo que se acende), não uma sobreposição.

## 77. O Peso chega no fim do capítulo 1: o altar do Tribunal (pedido do Pedro)
O dado começava com Fogo e Peso. O Pedro pediu que o jogador **não** começasse com o Peso e o ganhasse resolvendo um puzzle **do caminho
principal** (não um opcional), num buraco na parede ao lado de uma porta, com uma cena dramática: o dado entra devagar, a parede fecha, um
brilho, e ele volta com a marca do Peso. Depois, para mostrar o que o Peso faz, a porta só abre com o dado de Peso numa placa.
- **Selado** (`story/progress.ts`): `FACES[1].unlocked = !!flags.peso` (o marco `peso`). A face 2 aparece apagada, a tecla 2 diz "Selada", o
  caderno mostra 1/6 faces e a fala do tutorial passou a "Só uma tem nome, por enquanto". A sala de teste (`?lab=1`), a vitrine e o `?demo`
  ligam o Peso.
- **Onde:** no **Tribunal dos Rumores** (sala 24), o último puzzle do capítulo. É linear (a porta depende dele) e combina com o
  `HISTORIA.md` ("cada face é um capítulo e um altar"). O altar fica **embaixo da lei «DOIS BOATO IGUAL VERDADE»**: IGUAL é a palavra do Peso.
  Uma sala antes seria pior: o jogador atravessaria o Tribunal com uma face inútil ali, achando que ela fazia parte da solução.
- **A sala** (`rooms/tribunal.ts`, `altarExtra`): um bloco de pedra (1,3 × 0,75 × 1,18 m) com capa e degrau, encostado no fundo à direita da
  porta, e um nicho de 54 cm tampado por uma pedra.
  - A ordem certa acende os lampiões da porta, mas **não abre**. 1,3 s depois a pedra **racha**: decalque de rachadura com fio de ouro, pó,
    tremor, `altarCrack`, frestas com um fio de luz para se ver do outro lado da sala, e a câmera e o dado se viram para ela.
  - **"Empurrar a pedra"** (E/AGIR): ela recua 6 cm e desce para dentro do bloco (`altarPush`).
  - O dado olha para dentro e fala «EU DENTRO» · «VOCÊ ESPERAR». **"Pôr o dado"** só aparece quando ele termina de escrever (relógio de
    verdade, como o balão).
- **A cena** (motor: `ctx.altar`, `startAltar`/`altarTick` em `scene.ts`; fases `AltarPhase` em `types.ts`; tempos em `AL`; cerca de 11 s; uma
  vez só, sem pular; trava o jogador, esconde a mira, faixas de cinema):
  - 0 a 0,9 s: o dado sai da mão até a boca do nicho, num arco.
  - Até 1,8 s: ele para ali, respirando, com a face 2 ainda selada virada para o jogador.
  - Até 4,4 s: entra devagar (`altarSlide`).
  - 4,6 s: a pedra sobe e fecha (`altarShut`).
  - 6,1 s: o marco `peso` (a face muda lá dentro). As frestas acendem em ouro, a luz no fundo do nicho acende o chão na frente, a pedra treme e
    solta pó (`altarGlow`: coro, violoncelo, sinos e celesta). A câmera sobe até a lei e o IGUAL ganha um halo de ouro que pulsa; a palavra
    também acende (`fire`).
  - 8,6 s: a câmera desce, a pedra abre (`altarOpen`) e o dado sai com a face do Peso (o glifo IGUAL) virada para o jogador, brilhando.
  - 11,2 s: ele volta para a mão já na face 2 («2 · Peso»), comemora («IGUAL») e olha para a placa («PLACA»). Se o jogador demora, ele olha
    de novo a cada 25 s.
- **A placa** (`fire.ts`): `plate` fora da regra `commit` virou a **trava da porta**. Com a sala resolvida, a porta só abre quando o Peso
  afunda a placa, e **fica aberta** (dá para recolher o dado e passar).
- **Sons:** só gravações que o jogo já tem (pedra do pilar e da porta, o rolar e o pousar do dado, o baque) e os instrumentos do FluidR3.
- **Salvar e voltar:** com o Peso já ganho, o altar abre vazio, com uma brasa de luz dentro e o IGUAL da lei aceso; falta só a ordem e a placa.
  `skip()` (sala de trás num jogo carregado) dá o marco `peso`.
- **Testado no navegador** (PC 1280×720 e celular 915×412): a ordem 5-3-2-4-1 racha a pedra; empurrar abre; "Pôr o dado" libera depois da
  fala; a cena inteira; o dado volta na face 2 com o `peso`; a placa abre a porta, que continua aberta depois de recolher o dado; e chegar à
  luz encerra o capítulo. Ganchos de teste: `__altar.state()`/`crack()`, `__mdd.altarState()`.

## 78. Folhas dela mais discretas, o aviso da folha nova, a Lousa, a janela do Escrivão e o andar dele (pedidos do Pedro)
- **As folhas não entregam o fim.** A p8 (a 1ª folha secreta, na Lousa) dizia "Vou anotar os furos de luz do teto. Só os redondos. O primeiro fica
  onde eu acordei": mandava contar os furos e apontava para o plot. Agora a luz do teto aparece só de leve, sem instrução (`herpages.ts`):
  - p8: "Tem luz entrando pelo teto aqui também." · "Fiquei parada embaixo dela um tempo. Não sei esperando o quê.";
  - p7: "Contei tudo aqui. Os cantos, os degraus, as luzes lá em cima." (era "buracos redondos no teto, sempre um, dois...");
  - p18: "Parei de contar. Cada vez dava outro número." (era "Parei de contar os furos").
  O fio continua (ela fica embaixo da luz, conta tudo por mania, para de contar), mas ninguém diz "furos" nem manda contar (`HISTORIA.md`).
- **A folha nova chama o jogador para ler** (`diary.newPage`, `App.tsx`, `book3d.ts`). Ao pegar uma folha dela:
  - o personagem pensa uma frase curta: "Uma folha arrancada. A letra dela." na 1ª, depois "Outra folha dela." / "Mais uma folha dela." /
    "A letra dela de novo."; antes de ler o relato, "Uma folha arrancada. A mesma letra do caderno.";
  - o botão do caderno pulsa em dourado até ele abrir o caderno. No PC, que não tem botão fixo, ele aparece pulsando, com a tecla do
    caderno (J) embaixo;
  - o caderno abre **direto na folha nova** (e então para de pulsar).
  A legenda antiga ("Uma folha arrancada · É do caderno. A letra dela.") saiu das sete salas: o aviso agora é um só, no caderno.
- **A Lousa (sala 3):** os glifos que se copiam (DOIS e TRÊS) ficavam a 1,0 m do centro das lousas. A lousa tem 1,64 m e a moldura de pedra
  1,95 m, então a borda dela tapava o começo do símbolo (print do Pedro). Agora ficam a 1,3 m. A tocha da direita foi para z = −2,0, para
  continuar a 1,6 m ou mais do TRÊS.
- **A janela do Escrivão (Corredor dos Nichos):**
  - **A janela:** era baixa (1,0 a 2,1 m), com seis barras grossas e uma travessa no meio, bem na altura dos olhos. Agora vai de 0,7 a 2,4 m,
    tem 1,6 m de largura, quatro barras finas e uma travessa só, lá em cima. Ganhou um peitoril de pedra lavrada e uma mancha de luz quente
    no chão do corredor, que chama o olhar.
  - **A mini cena (só na 1ª vez):** quando o jogador chega à janela, ele para, e a câmera e o dado se viram e acompanham o capuz do
    Escrivão pela janela. Bem na frente dela, ele vira o capuz para o jogador por um instante. O jogador é solto quando ele passa do meio
    (cerca de 6 s). Das outras vezes ele só passa.
- **O andar do Escrivão travava** (`scribeRig.ts`, `walkLoop`). O ciclo é recortado do "Start Walking", e a emenda do fim com o começo misturava
  o quadril com o do começo do ciclo **sem somar o passo andado**.
  - Na costura o corpo escorregava cerca de 1,1 m para trás e, a cada volta (1,2 s), pulava de novo para a frente num quadro só: a cabeça dava
    um tranco de cerca de 3900 m/s².
  - Agora o passo é somado antes de misturar, e o recorte é o que melhor fecha o ciclo (1,067 s + 1,484 s, achado por busca; o antigo,
    1,15 + 1,333 s, era curto demais). Medido no esqueleto a 60 quadros por segundo: o maior tranco da cabeça caiu para 11 m/s², e os pés
    ficam no normal do passo.
  - Vale para as duas cenas do Escrivão andando (o poço e a janela).
- **Testado no navegador**, no PC (1280×720) e no celular (915×412):
  - o pensamento, o botão pulsando (com o J no PC) e o caderno abrindo na p8;
  - as duas lousas com o símbolo livre;
  - a mini cena da janela, com o jogador parado, a câmera acompanhando e o capuz virando, e o jogador solto no fim.
  - Ganchos de teste: `__mdd.addPage`, `setFlag`, `knowHer`, `newPage`.

## 79. O "resolvido", a música do menu e as pausas na música (pedido do Pedro; feito pelo subagente `sonoplasta`)
Tudo continua com **gravações reais**: os instrumentos do FluidR3_GM (três novos, do mesmo soundfont e com o mesmo crédito: **contrabaixo**,
**coro "oohs"** e **garrafa soprada**) e os efeitos CC0 que o jogo já tinha. Nenhuma fonte nova de efeito: as gotas novas e a "pedra assentando"
saíram dos pacotes já creditados (qubodup, rubberduck). Áudio total: **2,39 → 2,95 MB** (instrumentos 1,81 → 2,35 MB; efeitos 0,58 → 0,60 MB).
- **O resolvido** (`'solved'`, novo em `SfxName`; `audio.ts`, `solved()`). O momento de "consegui", de 2 a 3 s, que resolve. É uma cadência
  plagal com a terça de picardia, comum nos jogos de mistério:
  - a **pergunta**, em Ré menor: a harpa sobe ré, fá, lá, ré, e o coro respira;
  - a **resposta**, em Lá MAIOR (a Casa aceitando), 0,5 s depois: o grave da Casa (o mesmo tambor distante do escuro, agora com o acorde
    maior), o tímpano e o violoncelo em lá; o coro abre o acorde, a harpa o arpeja, um sino tubular toca e a celesta sobe.
  - **Toca uma vez por sala**, no instante em que o puzzle principal fica resolvido. O motor (`scene.ts`, `solvedTick`) vê `Room.isSolved()`
    passar de falso a verdadeiro até 1,2 s depois de um som da própria sala (a peça final, a porta). Carregar um jogo salvo ou `skip()` não
    toca nada, e reiniciar a sala e resolver de novo também não. No Tribunal ele toca quando a ordem fica certa: a pedra do altar racha
    1,3 s depois, por baixo dele. Na Antecâmara Fria (R5), toca no escuro, quando a porta abre: o escuro ali não é castigo.
  - O `'piece'` do mesmo quadro **espera um quadro** e, se foi ele que resolveu, quem toca é o resolvido. O violoncelo da porta (a "Casa
    aceita") dá lugar ao do resolvido: ele é cortado se ainda não começou e some se já começou (no Vestíbulo, a sala só conta como resolvida
    ~0,3 s depois do som da porta). Uma porta que abre até 5 s depois do resolvido fica só com a pedra (na Lousa, ela abre 1,6 s depois).
  - A **música abre espaço** (cai a ~18% em ~0,1 s e fica assim 2,6 s) e, em vez de voltar, **vai embora** por baixo: a frase termina ali e
    vem um silêncio de 35 a 60 s, para o resolvido respirar.
- **O passo certo** (`'piece'`) ficou pequeno e claro, para não se confundir com o resolvido: o clique de pedra de um mecanismo e duas notas
  que sobem uma quarta (mi, lá) na harpa, com a celesta por cima. Tem ~1 s, sem grave, sem coro e sem sino. **O erro**: o "toc" de madeira de
  antes e, por baixo, um baque de pedra abafado. Continua curto, porque se repete quando o braseiro está frio.
- **A música do menu, "O Poço"** (`TPROG`, `titleMusic`). É composta na hora como a do jogo, mas é outra peça: contemplativa, esparsa,
  grave e com muito espaço.
  - **Harmonia:** Ré; a volta tem oito acordes de 12 s (96 s): Ré aberto, Si bemol, Dó, **Lá maior (a luz)**, Ré menor com a nona, Sol menor,
    Si bemol e Lá suspenso, que vira Lá maior.
  - **O que toca:**
    - o contrabaixo segura o chão, com o violoncelo uma oitava acima;
    - o coro "oohs", mais macio que o "aahs" do jogo, respira o acorde;
    - a harpa cai devagar, de cima para baixo, como gotas de luz no poço;
    - a celesta brilha lá no alto;
    - um sino toca longe, de vez em quando;
    - a cada 30 a 50 s, uma garrafa soprada: o ar passando pela boca do poço;
    - nos acordes de luz, um fio de cordas por cima.
  - **O tema:** no começo de cada metade, lá, ré, mi, FÁ... mi, RÉ. Nas voltas ímpares vem a resposta, que sobe até o lá: olhar para cima.
  - **O eco e o volume:** o eco é mais longo que o das salas (0,78 s). A faixa tem ganho 1,55 (era 1,35; ver a revisão, abaixo): medido na
    gravação, a peça fica em −26,7 LUFS e a música do jogo em −22,7, ~4 dB abaixo (o compressor da mesa achata a diferença).
  - **Onde toca:** na tela inicial e nos submenus dela (Configurações, Carregar, Créditos) e no fim do capítulo, 6 s depois da fanfarra (os
    créditos de lá).
  - **As transições** (`leaveTitle`):
    - **Novo jogo:** um arpejo de Lá maior sobe com a câmera pelo feixe (harpa até a celesta, o coro crescendo, o sino na entrada do branco).
      Tudo some até ~3,1 s, antes de a página recarregar, sem corte seco. No jogo novo, a música só entra 22 s depois de o som ligar: o
      jogador acorda com o poço, o vento e as gotas;
    - **Continuar:** a peça some em ~1,5 s, junto do pulinho e do pontilhado. A do jogo entra ~3 s depois e cresce em ~10 s;
    - **outro espaço:** some e a página recarrega.
  - **Voltar à tela inicial** (pausa): o som some em 0,25 s antes de recarregar.
- **As pausas na música do jogo** (`gameMusic`). A música do jogo é a mesma de antes (o caráter não mudou), mas agora toca em **frases**:
  - **a frase:** uma ou duas voltas da progressão (64 ou 128 s; a 1ª do jogo tem duas) e a **coda**, o Lá menor que resolve e afina: o baixo
    e as cordas diminuindo, e uma última frase da harpa que desce. A música some no meio da coda (~12 s). Uma frase dura de 1min20 a 2min30;
  - **o silêncio:** de 45 s a 2 min. A música volta devagar (~10 s até o volume cheio);
  - **no silêncio, o ambiente sobe ~2,5 dB**, em ~4 s: o vento, o ar da sala, as gotas, o fogo, os passos (com um pouco mais de sala). A Casa
    respira mais (de 40 s a 1min30, em vez de 70 s a 2min30). O que precisa ser ouvido continua abaixando o ambiente: porta, erro, escuro;
  - **regras de contexto:**
    - um puzzle resolvido encerra a frase na hora (ver acima);
    - nas **áreas livres e respiros** (`Ambience.quiet`: R1 a R5 e a Biblioteca), a frase tem uma volta só e o silêncio é 1,5 vez mais longo;
    - no **escuro da Casa** a música recua junto com a luz (até 40%).
- **O ambiente, mais exposto no silêncio:**
  - **gotas:** seis gotas em vez de três (as novas saem do mesmo porão, com o "corpo" das antigas). Às vezes caem duas seguidas, às vezes uma
    lá longe, abafada e na sala longa;
  - **vento:** o laço de 16 s passeia devagar entre 70% e 115% de volume e de brilho, para não se perceber a volta;
  - **a Casa respira** de cinco jeitos, nunca o mesmo duas vezes seguidas. Aos três de antes somam-se pedrinhas e pó caindo em outra sala
    (`settle.mp3`, três quedas de pedra do rubberduck) e um bloco arrastado lá longe, quase só o grave (o `rise`, uma oitava abaixo).
- **Mesa de som** (só processamento):
  - cada música tem a sua **faixa** (seco, reverberação e eco) com volume próprio, por isso uma some enquanto a outra entra;
  - a **reverberação da música agora segue o volume de música**. Antes ela ia inteira para a sala mesmo com a música baixa ou desligada; as
    proporções do volume padrão continuam iguais;
  - o **eco dos efeitos** (celesta e harpa das falas, da escrita) tem linha própria. Antes passava pelo canal da música e sumia com ela no
    modo "só efeitos".
  - Ao religar a música no meio de uma frase, ela segue dali, sem tocar de uma vez os acordes que ficaram para trás (defeito antigo).
- **Testes:**
  - `__mdd.music()` mostra a cena, a fase, quanto falta e o volume das faixas. `__mdd.musicTest({ chords, rest, end, restNow })` encurta
    frases e silêncios. `__mdd.solvedRang()` diz quais salas já tocaram o resolvido;
  - `__mdd.renderAudio(s, ops)` grava o motor de verdade num `OfflineAudioContext` (`src/scene/audioRender.ts`, só em desenvolvimento; não
    vai para o build) e é com ele que se fazem as faixas de demonstração.
- **Revisão (o 2º sonoplasta, que terminou o trabalho):**
  - **Conferido no navegador** (Chromium, 1280×720):
    - o resolvido toca **uma vez** e no lugar do `'piece'` final: no Poço (acender, a porta, o resolvido); na Lousa (as duas lousas de cópia
      tocam o `'piece'`; a porta-lousa, o resolvido, e a porta abre 1,6 s depois só com a pedra); no Tribunal (o 5º braseiro; a pedra racha
      1,3 s depois); na Antecâmara Fria (no escuro, junto com a porta);
    - a música do menu entra no 1º toque, e abrir e fechar Configurações não a recomeça. No **Continuar**, ela some em ~2 s e a do jogo entra
      ~3 s depois, chegando ao volume cheio em ~12 s. No **Novo jogo**, o arpejo sobe e tudo some antes de recarregar; o jogo novo espera
      22 s pela música;
    - as pausas, com os tempos encurtados (`musicTest`): frase, coda e silêncio, com o ambiente subindo até ×1,32, e a volta. Numa área livre,
      o silêncio é 1,5 vez mais longo;
    - no escuro da Casa, o canal da música cai a 40% e volta. No modo "só efeitos", a frase fica parada e, ao religar, segue sem empilhar
      acordes. No mudo, o resolvido não toca.
  - **Corrigido:**
    - **Notas cortadas.** As gravações de notas longas (coro, cordas, baixo) acabam ainda soando. O coro do menu pedia entrada e saída de 1,6 s
      numa nota de ~3 s. Nas notas puxadas para cima (meio tom acima da gravação mais próxima), a gravação acabava antes do envelope, e a
      nota era cortada ainda soando: um "tique" abafado no fim de cada uma. Medido num `OfflineAudioContext` (o mi do coro, da gravação do
      mi bemol): antes, os últimos 40 ms estavam ~21 dB abaixo do pico e caíam a zero de uma vez; agora chegam a −81 dB. `note()` agora
      encolhe o envelope para ele acabar antes do fim da gravação (vale para tudo, também o suspiro do violoncelo da Casa respirando).
    - **O menu raspava meio tom nas trocas de acorde.** O coro do acorde que saía ficava no auge ~2 s dentro do seguinte: o dó natural do Dó
      por cima do dó sustenido da luz; fá e mi; lá e si bemol; e, no baixo, si bemol e lá.
      - Agora cada acorde se cala até 0,7 s depois do fim dele, e a reverberação cobre a passagem.
      - A harpa, a celesta, o sino e a garrafa escolhem notas do acorde que soa naquele instante, e também do seguinte, se ainda estiverem
        soando quando ele chegar. No Lá suspenso, depois da metade, a harpa também troca o ré pelo dó sustenido.
      - Medido na gravação: o dó natural sai em ~1 s, antes de o dó sustenido entrar (antes, ainda soava ~3 s dentro do Lá maior e cruzava
        com o dó sustenido). A peça ficou ~1 dB mais baixa, por isso o ganho subiu.
    - **Gotas.** As três novas eram estalos secos, com o brilho em 4 a 5 kHz, e não gotas. Foram trocadas por três do mesmo porão, com o
      "plim" das antigas (1,5 a 2 kHz): `drip.mp3` refeito (`build_audio.py`), `AUDIO_VERSION` 7, cache `v113`.
    - O lá grave do resolvido passou ao **contrabaixo**, gravado nessa altura, e não mais o violoncelo puxado abaixo da corda mais grave.
    - Pedir a música do menu com ela já tocando não a recomeça mais.
    - **Créditos** (`CREDITS.txt`): os três instrumentos novos e o autor certo das gotas (Independent.nu, enviado por qubodup; CC0 conferido
      na página).
  - **Testes:** `__mdd.music()` mostra também o canal da música (`bus`, `verbBus`) e o escuro aplicado (`dark`).
  - **Faixas de demonstração:** gravadas com `renderAudio` e convertidas com o `ffmpeg`, fora do projeto: o resolvido (antes e depois), a
    peça do menu e a pausa da música do jogo.
- **O resolvido refeito com gravações (pedido do Pedro: "ficou bem destoante dos restantes, ficou mais sintético").** A versão com coro de
  ataque lento, tímpano, violoncelo e contrabaixo empilhados numa cadência inteira soava como um jingle de MIDI. Os outros sons do jogo são
  gravações de pedra, porta e dado, com no máximo um toque de harpa ou celesta. Agora o resolvido é da mesma matéria:
  - a trava de pedra que solta (`plate1`, mais grave), a pedra assentando (`settle`) e um baque surdo (`boom`);
  - o **gongo gravado** a 0,668 da velocidade. Medido: as parciais fortes dele caem em mi (+40 cents), dó sustenido e lá, um Lá maior com a
    desafinação natural de gongo, por isso ele fica por baixo;
  - por cima, o mesmo par do passo certo, agora inteiro e resolvendo: a harpa em lá, dó sustenido, mi e lá, a celesta em lá e mi, e o **sino
    gravado** afinado no lá (a parcial forte dele está em 1827 Hz; toca a 0,963).
  Sem coro, tímpano, violoncelo nem contrabaixo. O volume fica parecido com o de antes (−18,2 LUFS sozinho, −15,6 com a porta, medidos na
  faixa de demonstração). O duck da música, o silêncio depois e o "uma vez por sala" continuam iguais.
- **Um som para cada tipo de solução (pedido do Pedro: "tipos de efeito sonoro para variados tipos de solução").** O jogo tem agora:
  - o **passo certo** (`piece`), um acerto no meio do puzzle;
  - o **resolvido** (`solved`), o puzzle principal da sala;
  - o **segredo** (`secret`, novo), o nicho escondido que se abre com uma folha dela ou uma gema. Os nichos de segredo (`makeGemNiche`)
    tocavam o som da porta. Agora tocam o próprio: a laje pequena correndo (a pedra da porta, mais aguda e curta), um brilho de vidro, a harpa
    no lá e três notas de celesta subindo com eco. É menor e mais misterioso que o resolvido;
  - a **porta** (`door`), o **erro** (`error`) e o **fim do capítulo** (`fanfare`).
  - Para o Pedro ouvir cada um **sozinho**, o gravador de demonstração (`audioRender.ts`, só em desenvolvimento) ganhou a opção `dry`:
    sem música, sem vento e sem o "ar" da sala; o silêncio entre os sons é absoluto.
- **Só pedra, nada de mágico (pedido do Pedro).** Dos seis efeitos que ouviu sozinhos, só a **porta** e o **erro** ficaram bons: "todos os
  demais parecem mágicos demais; o som sintético e mágico não encaixa no nosso jogo; sons que lembrem rochas". Então o **resolvido**, o
  **passo certo**, o **segredo** e o **fim do capítulo** perderam todo instrumento (harpa, celesta, sino, gongo, coro) e viraram só gravações
  de pedra, mecanismo e peso:
  - **passo certo:** uma lingueta de pedra caindo no lugar (o estalo da placa, o chocalho da trava, uma pedrinha);
  - **resolvido:** o mecanismo da Casa destravando (três linguetas em sequência, cada vez mais graves; o ferrolho; um baque pesado com o
    grave surdo; a pedra arrastando e assentando; pedrisco caindo), ~2,2 s;
  - **segredo:** uma laje pequena correndo de lado, poeira e pedrisco, a pedra assentando e um toque oco quando ela para;
  - **fim do capítulo:** a Casa inteira se mexendo (estrondo grave e longo, arrasto enorme, uma laje correndo ao longe, a pedra assentando,
    pedrisco e uma laje que bate longe), ~5 s.
  - Níveis medidos, cada um sozinho: resolvido −19,4 LUFS, fim do capítulo −18,2, passo certo −24,0, segredo −24,5. Para comparar: a porta
    está em −17,5 e o erro em −26,3.
  - A porta volta a tocar sempre o violoncelo grave dela, que o Pedro aprovou (antes, logo depois do resolvido, ela ficava só com a pedra).
  - **Ainda com instrumento** (o Pedro não avaliou): a escrita que acende, a cena da gema, o altar do Peso, o "Novo jogo" da tela inicial
    e a música (as notas das faces saíram no §86).
- **Um fio de "descoberta", bem baixo (pedido do Pedro: "ficou bom, só adicionar um pouco, mas bem pouco mesmo, de efeito de descoberta").**
  Por baixo da pedra, só instrumentos de som orgânico, nunca celesta, sino, gongo ou coro:
  - **passo certo:** uma nota de harpa grave (lá);
  - **segredo:** as cordas entrando devagar num Lá maior aberto e uma nota de harpa;
  - **resolvido:** depois do baque, o violoncelo grave (o mesmo da porta) e as cordas abrindo num Lá maior, e uma nota de harpa no fim;
  - **fim do capítulo:** o violoncelo grave e as cordas, por baixo do arrasto.
  - Medido pela diferença entre a gravação com e sem a camada nova (a pedra é idêntica nas duas), a camada fica 15 a 17 dB abaixo da
    pedra no resolvido, no segredo e no passo certo. No fim do capítulo a medida dá −12,5 dB, inflada pelo compressor geral, que reage ao
    estrondo longo. O volume total quase não muda (menos de 0,4 dB).

## 80. A abertura da editora, a tela inicial que espera o cenário, o dado mais vivo, a tela de carregamento e a mira (cenógrafo, pedidos do Pedro)

- **A editora: «CINCO RISCOS»** (`src/ui/Splash.tsx`, `src/ui/chalkart.ts`). A 1ª versão, «Pedra-Sabão» (uma laje clara com o nome a giz),
  não agradou: o Pedro pediu outro nome e um símbolo mais original, desenhado pelo giz do jogo. Foram propostas «Quina» (a face do cinco feita de
  riscos), «Cinco Riscos» e «Olho de Giz»; **o Pedro escolheu Cinco Riscos**, por ser um nome que serve também a outros jogos. Agora: o escuro,
  uma **luz quente se acende numa parede das salas** (a mesma alvenaria do jogo) e o **giz do jogo** (os quadradinhos claros `#f0ecdc`, que
  falham no grão da pedra) risca, traço a traço, o símbolo, a **contagem de cinco dos condenados** (quatro riscos e o quinto atravessado,
  passando da conta), e depois o nome, com um toco de giz na ponta soltando pó; no fim a luz baixa até o preto e a tela inicial se abre. Tudo em
  pixel, no tamanho de pixel do jogo; ~4 s; um toque, clique ou tecla pula; uma vez por sessão do navegador (voltar à tela inicial no meio do
  jogo não repete); `?splash=0` pula, `?splash=1` força. Ela só sai quando a tela inicial está pronta.
- **A tela inicial não "sobe do preto" mais.** O defeito: o menu aparecia (subindo de baixo) com a tela ainda preta, e o cenário surgia segundos
  depois, porque o 1º desenho de cada material compila o programa de sombreamento, e os modelos 3D chegam depois. Agora a cena avisa quando está
  pronta (`onReady`: 4 quadros desenhados, os modelos chegaram, a fonte carregou; no máximo 10 s; `src/story/loading.ts`) e só então, depois da
  abertura, a imagem **se abre do preto** (1,1 s, o dado junto), o **logo** aparece no lugar e o **menu** em seguida, sem subir de baixo. O dado já
  está no lugar dele no 1º quadro (antes ele vinha girando até a posição).
- **O dado mais vivo na tela inicial** (`scene.ts`, `titleActTick`): de tempos em tempos (5 a 10 s), se ninguém mexe no mouse, ele faz alguma coisa e
  volta reto ao chão, de rosto para a câmera:
  - **tenta rolar**: faz força (aperta a boca, semicerra os olhos), levanta de lado sobre a quina de baixo e cai de volta com um baque (som baixo),
    duas ou três vezes, cada vez um pouco mais alto, e **desiste com um leve suspiro**;
  - **olha em volta**: vira o corpo um pouco para um lado, olha, volta;
  - **olha o feixe** de luz lá em cima: inclina para trás e a íris se fecha com a claridade;
  - dá um **pulinho**.
- **O rosto mais vivo, sempre NEUTRO** (mudou: §190, Pedro 12/12: os gestos continuam por cima das caras) (`dielife.ts`, desenho em `textures.ts`), na mão, na tela inicial e na de carregamento:
  - **olhar de canto**: só as íris vão ao canto do olho e ficam lá um instante (o rosto não vira), com a pálpebra de cima 1 px mais baixa; às vezes
    pisca ao voltar;
  - **sobrancelhas que mexem sozinhas**: uma (ou as duas) sobe 1 px e volta; a do lado para onde ele olha de canto às vezes sobe junto. Elas só
    sobem e descem **retas**, nunca inclinam (inclinar é o que faria cara de bravo ou de triste);
  - **o olho descansa**: a pálpebra de cima desce um pouquinho por alguns segundos e volta (o olho muda de forma sem mudar a expressão);
  - **a íris se fecha** olhando para a luz forte (o feixe do poço, na tela inicial);
  - **o leve suspiro**: puxa o ar (sobe e "enche" um tiquinho, sobrancelhas sobem, narinas abrem) e solta devagar (desce, as pálpebras caem um
    pouco, a boca entreabre 1 px). De vez em quando (mais vezes na tela inicial). Não é tristeza nem cansaço: é só ele respirando.
  A boca continua sempre reta (§51); nada disso é emoção.
- **A tela de carregamento** (`src/ui/LoadingScreen.tsx` + o fundo em `src/ui/loadart.ts`; o motor entra no modo `load`): depois de **Novo
  jogo** (a subida pelo feixe até o branco, que vira preto), de **Continuar** (o dado pula para fora e a imagem vira pontilhado até o preto) e de
  **Carregar** outro espaço. Três rodadas com o Pedro: o preto liso com a barra ficou "muito purista"; a parede com o fogo e os riscos de giz
  ganhou vida, mas ele pediu **o dado em 2D, mexendo o rosto**, e **uma barra com mais coisas do jogo**. Agora:
  - uma **parede das salas no escuro** e uma **bancada de pedra** embaixo; do alto à esquerda desce a **fresta de luz fria com poeira boiando**;
  - na bancada, a **canaleta** por onde o **fogo corre** conforme carrega e **cinco braseiros** de ferro (pé, haste, bacia) que **se acendem um a
    um quando o fogo chega**, com clarão e faíscas, e cada um **ilumina a parede** (a mecânica do jogo: o fogo corre e acende);
  - na parede, **os desenhos a giz dos condenados** (os mesmos das paredes do jogo, ver abaixo; nada de glifo, pedido do Pedro, que trocou a
    frase «ACENDER BRASEIRO» que estava ali): **quem passa de capuz**, dentro da fresta de luz fria, se vê desde o começo; **a porta, a
    contagem dos dias, o dado e a luz do poço** ficam no escuro e **aparecem quando um braseiro acende perto** (o giz devolve bem a luz). A tela
    fica pronta com os cinco acesos;
  - no canto, **o dado em 2D, em pixel**, quase de frente, com **o rosto vivo de verdade** (o mesmo de `dielife.ts`/`textures.ts`: os olhos seguem
    a ponta do fogo e espiam o desenho que acabou de aparecer, pisca, mexe as sobrancelhas, olha de canto, suspira); **recua a cada braseiro que
    acende** (como no jogo), se anima quando os cinco estão acesos, a luz da chama esquenta a lateral dele e, no clique de começar, **sai pulando pela direita** enquanto a
    parede escurece (0,5 s);
  - o aviso «Clique/Toque para começar» fica embaixo da canaleta (nada por cima de nada).
  O fundo é pintado a cada quadro num canvas no tamanho de pixel do jogo e entra no **pós-processo** (`tBack`/`uBack`): a mesma paleta e o mesmo
  pontilhado do jogo. O lugar salvo é preparado por baixo (o mundo fica parado), e a tela espera **os modelos, os primeiros quadros e as
  gravações de som** (no máximo 15 s; a barra leva no mínimo ~1,4 s).
  - **Os sons que chegavam tarde**: antes, as gravações só começavam a baixar depois do 1º toque/tecla (e, depois de Novo jogo, a página recarrega:
    era preciso um gesto novo). Agora o motor de som (`audio.ts`, `prepare`) cria o contexto de áudio **suspenso logo ao abrir a página** e já
    baixa e decodifica tudo durante a abertura, a tela inicial e a de carregamento; nada é agendado antes do gesto (`unlock`), para não tocar tudo
    junto depois.
  - **No fim**: se o som já está liberado (Continuar no mesmo espaço: houve o clique), o jogo segue sozinho; se a página acabou de recarregar (Novo
    jogo, Carregar), aparece **«Clique para começar»** (no celular, **«Toque para começar»**) piscando sobre a barra: é o gesto que o navegador exige
    para o som sair e, no PC, para prender o mouse (antes aparecia "Clique para jogar" por cima da cena de acordar, e ela começava muda).
  - Depois do clique: num jogo novo, a cena de acordar começa no preto como sempre; num jogo salvo, o véu se abre (1,1 s) e aparece o nome da sala.
- **Os desenhos a giz das paredes, melhorados** (`src/scene/chalkdraw.ts`; pedido do Pedro). Os desenhos que os condenados deixaram nas paredes
  eram linhas retas finas, de vetor, sem cara de giz. Agora saem do **mesmo giz do jogo** (os quadradinhos claros que falham no grão), **feitos à
  mão**: tremor, traço mais grosso no meio e fino nas pontas, alguns traços repassados, pó em volta, partes apagadas (esfregadas). Os desenhos:
  **o braseiro** (três línguas de fogo), **a porta** em arco com tábuas, cinta e argola, **o dado** com o rosto (boca reta), **a luz do poço** com
  alguém embaixo de braços erguidos, **quem passa de capuz** (o Escrivão, visto pelos condenados), **uma mão** contornada, **o rosto apagado** e
  **a contagem dos dias**. Nas salas, um pouco mais foscos que o giz puro (ao lado das tochas, o branco saturava em laranja e parecia brasa), e
  na resolução certa para a distância (~85 px/m na Galeria, ~105 nos corredores estreitos).
  - **A Galeria dos Condenados**: as centenas de riscos, o rosto apagado, a porta e o desenho dos tamanhos, nos mesmos lugares. **No desenho dos
    tamanhos, GRANDE e PEQUENO estavam errados** (com uma base embaixo, como um U); agora são como no léxico, só as duas laterais (V) com os
    pontos (0, 2, 6, 8 e 4). O braseiro grande e o pequeno continuam lá, e a folha nº 6 continua a três passos.
  - **Os corredores**: além dos riscos (uns 4 em cada 10 corredores compridos), alguns ganham **um desenho** (hoje quatro: o braseiro, a mão, o
    dado e quem passa de capuz), no trecho mais comprido, na altura dos olhos.
  - **A Lousa**: os riscos de quem contou os dias ao lado da 1ª lousa, com o giz novo.
  - **Não mexi no mural da Biblioteca** (porta, livro, chave, sino): a porta e o livro de lá são de propósito o mesmo rabisco que o dado mostra
    quando traduz uma palavra, e o puzzle é casar os dois.
- **A mira só aparece com o jogo de fato começado**: a interface começa com ela escondida, a tela inicial e a de carregamento contam como cena, e o
  motor avisa já no 1º quadro (antes ela piscava no meio da tela no começo do jogo e só depois sumia). Nas cenas (acordar, o poço, o dado ao centro,
  a gema...) ela some e volta quando a cena acaba, como antes.

## 81. O andar do Escrivão: a túnica não é calça (cenógrafo, pedido do Pedro)

O Pedro achou o andar do Escrivão animado "meio estranho" e pediu para arrumar ou voltar ao de antes. Filmando o passo quadro a quadro (de lado, de
3/4 e de frente), o problema não era o recorte do ciclo (o de §78 e o antigo de §70 dão quase o mesmo movimento, e o de agora é o mais liso na
emenda), e sim o **pano**:

- **A túnica andava como calça.** Na hora de pôr o esqueleto, o Mixamo prendeu a túnica de baixo, a barra do casaco e a estola aos ossos das
  PERNAS (coxa, canela, pé e ponta do pé). A cada passo o pano ia junto com a perna: a barra se esticava em cunha para trás, a túnica se abria entre
  as pernas e a estola vermelha rasgava em tiras. Agora (`robeNotTrousers` em `scribeRig.ts`, uma vez quando o arquivo carrega) o pano que estava
  nas pernas passa para o **quadril**, e só um pouco dele (`ROBE_SWAY` = 22%) fica na coxa do mesmo lado: a túnica cai como um sino e a barra
  balança de leve com o passo, como no Escrivão de código. Só os **sapatos** (achados pela cor quase preta da textura) continuam nos pés: eles
  aparecem e somem sob a barra a cada passo, sem o pé escorregar no chão.
- **Os braços de pinguim.** O "Start Walking" abria os braços para os lados e dobrava a mão esquerda de lado na frente da barriga. Andando, as mãos
  agora caem junto do corpo, um pouco à frente (`ARM_HOLD` = 70%, os dois ossos do braço, como já se fazia ao debruçar), cada uma balançando pouco ao
  contrário do pé do mesmo lado, e os pulsos voltam à pose de pé. Quando a mão direita tem o que fazer (ir ao manto, erguer o dado), ela manda.
- O recorte do ciclo ficou o de §78 (1,067 s + 1,484 s, emenda de 0,35 s); os números estão em `WALK_CUT`, num objeto, para os testes compararem
  recortes. Nada mudou no debruçar, no erguer do dado nem nos tempos das cenas (o poço e a janela dos Nichos). `?escrivao=antigo` continua
  mostrando o Escrivão de código, se o Pedro quiser comparar.

## 82. A barra de carregamento vira uma frase que a luz enche (cenógrafo, pedido do Pedro)

O Pedro achou estranhos os cinco braseiros em cima da barra e pediu que a barra tivesse o efeito dos puzzles de glifos, "aonde a luz vai enchendo".
Saíram a canaleta de fogo e os braseiros (`ui/loadart.ts`). No lugar:

- **A frase talhada.** Uma laje de pedra lavrada presa à parede (borda de cima clara, de baixo escura, uma sombra embaixo, como as lousas das
  salas) com a frase do Escrivão na cena do poço, «EU DAR DADO · VOCÊ LER» (6 símbolos), no desenho exato dos glifos do jogo (`drawGlyphPart`).
  Apagada, ela é como as frases acendíveis (§53): o sulco escuro preenchido de marfim fosco, com uns pontinhos onde o marfim descascou.
- **A luz que enche.** Conforme carrega, a luz dourada corre pelos sulcos **traço a traço, na ordem da escrita**, símbolo por símbolo, e pula de
  uma palavra para a outra como nas frases do jogo (0,35 de símbolo). Cada símbolo clareia quando a luz chega nele e assenta (o pulso de §59),
  toca a nota dele (celesta e harpa, `sfx.glyph`, a mesma das frases acendíveis) e depois respira de leve, com o reflexo correndo pelos traços.
  O brilho fica no desenho: o ouro do tamanho do sulco, um fio claro no meio e um halo estreito pontilhado. Na ponta da luz, um ponto
  branco-dourado tremula e solta um pó de luz que sobe; com tudo aceso, o pó sai de vez em quando de um símbolo.
- **A luz na parede.** Cada símbolo aceso clareia a parede em volta (mais para cima que para baixo), e os desenhos a giz aparecem com essa luz,
  como antes apareciam com os braseiros (subiram um pouco para dar lugar à laje). O dado olha a ponta da luz e o desenho que acabou de aparecer;
  com a frase inteira acesa, ele se anima. A tela só sai quando a frase está toda acesa (o mesmo "pronto" de antes).
- O aviso «Clique/Toque para começar» fica na frente da bancada, embaixo da laje (`LOAD_BAR.prompt`).
- A frase é só uma escolha de cenário (uma fala que já existe no jogo); se o narrador quiser outra, é trocar `PHRASE` em `loadart.ts` (a laje e
  o tamanho dos símbolos se ajustam sozinhos à largura).

## 83. O dado da tela de carregamento em 2D de verdade (cenógrafo, pedido do Pedro)

O Pedro aprovou a frase da barra (§82) e pediu o dado "de fato em 2D, com a face totalmente virada para o jogador". Saíram as faces de cima e
de lado que imitavam uma caixa em perspectiva (`drawDie` em `ui/loadart.ts`): fica só a face da frente, o mesmo rosto vivo (olhar, piscar,
sobrancelhas, suspiro), chapada, no tamanho do pixel do jogo, com 1 px de contorno escuro para se separar da parede, a borda virada para a frase
pegando a luz dourada e o lado esquerdo do rosto mais quente. Como agora é um desenho, ele pula como desenho animado: estica um pouco no ar e
achata ao pousar, apoiado na bancada pelo meio de baixo; a sombra de contato pontilhada encolhe no pulo. No clique de começar, sai pulando pela
direita, como antes.

## 84. O ritmo das novidades: o giz chega no meio do capítulo 2 (decidido pelo Pedro)

O Pedro não quer duas mecânicas novas em seguida: o Peso chega no fim do capítulo 1 (o altar do Tribunal, §77), então o giz **não** vem logo
no começo do capítulo 2 (o plano antigo, §16 e §19). Fica valendo um ritmo fixo: **uma novidade a cada meio capítulo**, alternando face do dado
e ferramenta, para o jogador aprender cada uma sozinha antes da próxima.

| Momento | O que chega | O que se usa |
|---|---|---|
| Fim do capítulo 1 (o Tribunal) | **Peso** (IGUAL) | |
| 1ª metade do capítulo 2 | nada novo | **Fogo + Peso**: primeiro 2 ou 3 salas só de Peso, depois os dois juntos |
| **Meio do capítulo 2** | **o giz**, com o Escrivão de perto pela primeira vez | |
| 2ª metade do capítulo 2 | nada novo | **Fogo + Peso + giz** |
| Fim do capítulo 2 | **Eco** (a 3ª face, num altar, como o Peso) | |

- **Onde o giz chega:** na volta à **Biblioteca**, o centro do mundo (no capítulo 1 ela era o grande respiro do meio do capítulo; no 2 repete o
  papel). Um **elevador de contrapeso**, que só o Peso move, leva ao **2º andar** (no capítulo 1 as escadas para cima estão desabadas e os andares
  de cima só se veem pelo vão do Átrio). Lá em cima o Escrivão espera, de perto pela primeira vez: escreve a frase da sentença («EU ESCREVER
  SENTENÇA», depois «VOCÊ LER SENTENÇA ?») e deixa o giz. A cena guardada de A Entrada (`rooms/room1.ts`) serve de base. É o momento em que o
  jogador entende a premissa (`HISTORIA.md`, "Como a premissa é revelada cedo").
- **Paga uma pista do capítulo 1:** pela grade do escritório do Escrivão, na Biblioteca, já se vê um **toco de giz** em cima da mesa.
- **O que isso pede das salas:** nenhum puzzle da 1ª metade do capítulo 2 pode depender do giz. Das salas guardadas, O Salão das Brasas e O
  Mirante (Fogo + Peso) servem para a 1ª metade; A Lacuna, O Selo e A Placa que Julga (com giz) só depois do meio.
- Os textos e a cena são do `narrador`; os puzzles, da sessão de puzzles. Aqui fica só onde cada coisa chega.

## 85. Os desenhos do dado: livro, pegar e escrever refeitos (cenógrafo, pedido do Pedro)

Os desenhos que o dado mostra (`src/scene/sketch.ts`, na face de cima, no balão e nos murais da Biblioteca) continuam no mesmo estilo, de traço
grosso e limpo com o laranja do fogo, porque têm de ser lidos de relance em 40 px (os desenhos a giz das paredes, §80, são outra coisa: o
giz fino dos condenados). Três se liam mal e foram refeitos:
- **livro**: era um retângulo em pé, que parecia uma porta. Agora é o livro **fechado e deitado**, visto um pouco de cima: a capa, a espessura
  das folhas na frente, a lombada e a fita laranja. É o desenho da fala «LIVRO» do dado no Vestíbulo e do bloco LIVRO do mural de encaixe.
- **pegar**: era uma mancha. Agora é uma **mão descendo e fechando os dedos** em volta do mesmo livro, com uma **seta laranja para cima** (o
  contrário da placa, em que a seta aperta para baixo). É o desenho de «VOCÊ PEGAR LIVRO» no Vestíbulo. Numa segunda passada (o Pedro pediu
  para melhorar), a mão deixou de ser contorno, que em 40 px parecia um ancinho, e virou **mão cheia**, em marfim: pulso, costas da mão,
  os quatro dedos juntos com a separação escura e o polegar do lado, pousados na capa.
- **escrever**: tinha riscos demais (mão, página, pena e um livrinho). Agora é uma **folha** com duas linhas já escritas e a **pena** escrevendo
  a terceira, que sai laranja da ponta. É o mural ESCREVER da Biblioteca.
- O mural de encaixe usa o mesmo desenho do dado, então os dois mudaram juntos e o puzzle de casar o desenho com o nome continua igual.

## 86. O som da interface: coisa de verdade, não mágica (pedido do Pedro)

"Uma coisa que acho que podemos melhorar é o som de UI, de clicar nas coisas." Os sons de interface eram notas de instrumento: uma celesta
em todo clique, harpa ao abrir a pausa, glockenspiel ao anotar e uma nota de glockenspiel diferente para cada face do dado. Pela mesma regra
do §79 (efeito é coisa física; nada de celesta, sino ou glockenspiel), todos viraram gravações de **pedra, papel, couro e metal**, cada um
ligado ao objeto que aparece na tela:

- **Menus (pedra talhada, `src/ui/Menus.tsx`):**
  - **apertar um botão** (`uiblip` com força 0,75 ou mais; também o E/AGIR e as opções da pergunta do dado): um toque curto de pedra, a
    pedrinha batendo grave e o corpo do toque;
  - **passar pelas opções, mudar de aba ou de ajuste, o dado falando** (força abaixo de 0,75): só o tique da pedrinha, bem baixo;
  - **abrir a pausa** (`uiopen`): um arrasto curto de pedra e a tábua assentando; **fechar** (`uiclose`): a pedra assentando, grave.
- **O caderno (`src/book/book3d.ts`), com as gravações de livro do RPG Sound Pack do Kenney (CC0):**
  - **tirar da bolsa e abrir** (`bookOpen`): o couro da bolsa e o livro abrindo; **fechar e guardar** (`bookClose`): o livro fechando e o
    couro;
  - **virar a página** (`uiflip`): papel de verdade, três tomadas em rodízio (antes era o "swap" do dado);
  - **tocar numa parte do papel** (`bookTap`: escolher uma linha do índice, um símbolo, uma ferramenta do mapa): o comecinho de uma virada de
    página, curto e baixo;
  - **o fecho de metal** (`bookLatch`): o trinco de metal.
- **Anotado no caderno** (`uinew`, um símbolo novo avistado): um risco de lápis no papel.
- **Trocar a face do dado** (`face`): o dado batendo de leve na mão, um pouco mais agudo a cada número (antes era uma escala de
  glockenspiel).
- Arquivos novos em `public/audio/sfx/`: `book_open`, `book_close`, `book_flip1` a `book_flip3` e `latch` (mapa em `tools/build_audio.py`;
  `AUDIO_VERSION` 8). Os outros sons já estavam no jogo (`bounce4`, `put1`, `put2`, `rise`, `catch`, `erase`, `bounce1`).
- **Níveis medidos**, cada um sozinho (pico): apertar −18 dB, passar por cima −29, mudar de aba −28, abrir a pausa −18, fechar −16, abrir o
  caderno −9, virar a página −10, tocar no papel −21, o fecho −10, fechar o caderno −9, anotado −25, trocar a face −11. Os do caderno são
  mais altos de propósito: é o objeto grande que o personagem tem na mão; os de passar por cima são os mais baixos porque tocam a toda hora.

## 87. As configurações cabem em qualquer janela (pedido do Pedro)

"Menu tá bem estranho, e dependendo da janela fica o botão de voltar cortado lá embaixo." Três defeitos na tela de Configurações:

- **O Voltar sumia.** A tábua inteira rolava junto com a lista de opções, e a lista tinha uma altura máxima calculada à parte. Em janela
  baixa ou estreita (no PC, 820 × 620, com as abas em duas linhas; no celular, a aba Imagem) a tábua passava da tela: duas barras de
  rolagem e o Voltar cortado embaixo. Agora as tábuas grandes (configurações, espaços de jogo, créditos) são uma coluna: o título, as abas e o
  Voltar ficam **sempre à vista** e **só o meio rola**, numa barra de pedra fina. A altura máxima usa `100dvh`, a altura de verdade da tela
  do celular (com a barra do navegador).
- **Letras de dois tamanhos.** No celular o nome da opção saía com o dobro do tamanho das escolhas (`--fm` × `--fs`): o nome parecia título
  e os botões ficavam pequenos demais para o dedo. Agora o nome e as escolhas usam a mesma letra em qualquer tela. O número dos ajustes (o
  "0" do Brilho) fica colado na barra, não solto na ponta da linha. No celular baixo, o ícone do título cai para 24 px.
- **Nada dizia que havia mais embaixo.** No celular a barra de rolagem só aparece enquanto se rola. Com opções escondidas embaixo, a borda
  de baixo da lista esmaece e **três pontinhos de ouro** piscam entre a lista e o Voltar; com a lista já rolada, a borda de cima também
  esmaece (`useScrollCue` em `src/ui/Menus.tsx`).
- Testado em 6 tamanhos (celular 915 × 412 e 740 × 360; PC 1280 × 720, 1400 × 560, 1920 × 1080 e 820 × 620): o Voltar fica inteiro dentro da
  tábua e da tela em todos, a tábua não rola mais (só a lista), e o Voltar funciona.

## 88. O visual das configurações (pedido do Pedro: "quero que melhore o visual desse menu")

A tela parecia um formulário: abas soltas, cada escolha numa caixinha separada, tudo na mesma pedra lisa. Agora ela segue a mesma regra do
resto da interface (pedra é o mundo, ouro só no que está escolhido; `src/ui/menus.css`):

- **A tábua** ganhou a moldura de 9 pedaços das caixas de fala e dos avisos (`--frame-stone`, `frames.css`): quina de cima clara, sulco e
  cantos lascados pixel a pixel. Vale para todas as tábuas de menu (pausa, espaços, confirmação, créditos), que antes usavam uma borda de
  CSS com os cantos cortados.
- **As abas** são entalhes no alto de uma **laje** (o painel das opções): a aba escolhida é da mesma pedra da laje e se emenda nela, com
  a quina clara em cima e o texto em ouro; as outras ficam atrás, mais escuras, com o ícone apagado.
- **Cada opção é uma linha da laje**: o nome à esquerda e as escolhas num **sulco talhado** à direita, onde a escolhida é a pedrinha que sobe,
  em ouro, com o ponto dos glifos. Os ajustes (volume, brilho, campo de visão) têm a fileira de entalhes no mesmo sulco, entre as duas
  pontas de pedra, e o número colado.
- **A linha em que se está** ganha um ponto de ouro antes do nome e um fundo um pouco mais claro: pelo teclado (`:focus-visible`) ou com o
  mouse por cima. No toque nada fica marcado (o toque não é "estar" numa linha).
- **Tudo cresce junto na tela grande**: bordas, pontos, setas, entalhes e os ícones das abas crescem em pixels inteiros com a escala da
  tela (`--px`), no mesmo passo das letras. Antes, em 1920 × 1080, as letras eram de 30 px e as barrinhas continuavam de 8 px.
- Testado no celular (915 × 412) e no PC (1280 × 720 e 1920 × 1080), nas abas Áudio, Imagem, Controles e Acessibilidade, e a moldura nova na
  pausa, na confirmação e nos espaços de jogo.

## 89. A pasta e o endereço passam a se chamar «sentenca» (pedido do Pedro)

A pasta do jogo virou `apps/sentenca/` (era `apps/masmorra-do-dado/`) e o endereço publicado virou
**https://peterpedrons-maker.github.io/dungeon-depths/sentenca/**. Sem o «ç»: num endereço ele vira `%C3%A7`, e o link fica feio e fácil de
errar quando alguém digita.

- `vite.config.ts` (`base`), o cache do service worker (`sentenca-vNN`), o nome do pacote e todos os caminhos em `CLAUDE.md`, nos três
  subagentes (`.claude/agents/`), no `.gitignore` e no `PUZZLES.md` foram trocados. O workflow de publicação não mudou: ele publica sozinho
  cada pasta de `apps/`.
- O nome que o jogador vê também virou **Sentença**: o título da aba do navegador e o nome do app instalado (`manifest.webmanifest`), que
  ainda diziam «Masmorra do Dado».
- **Os jogos salvos continuam**: o salvamento fica no navegador por site (`peterpedrons-maker.github.io`), não por pasta, e as chaves
  (`mdd-...`) não mudaram.
- O endereço antigo (`/masmorra-do-dado/`) deixa de existir. Quem instalou o jogo pelo endereço antigo precisa instalar de novo pelo novo.
- A branch do cenógrafo (`claude/cenografo`) ainda usa a pasta antiga: ao juntar, o git acompanha a troca de nome dos arquivos que já
  existiam; arquivos NOVOS criados lá na pasta antiga precisam ser movidos para `apps/sentenca/`.

## 90. O ícone do app é o dado 2D da tela de carregamento (pedido do Pedro)

"Faz com que o ícone do aplicativo seja o ícone 2D do dado que aparece na tela de loading, ou alguma daquelas figuras das paredes; acho que o
dado ficaria melhor." Ficou o dado. O ícone era a face do dado com o triângulo ACENDER (§45, passo 6).

- **É o mesmo desenho do jogo**, não uma cópia: `tools/build_app_icon.mjs` abre o código do jogo num navegador (Vite + Playwright), pega a
  face de `dieRostoCanvas` (a face 3, a do Fogo, com o ouro, os rebites e os olhos acesos; o rosto de afeição neutra olhando para quem vê),
  pinta com a mesma luz chapada da tela de carregamento (§83, `src/ui/loadart.ts`) e amplia em pixels inteiros. Se o rosto do dado mudar,
  basta rodar o script de novo.
- Em volta: o contorno escuro de 1 pixel e, atrás, o escuro das salas com uma luz quente em anéis pontilhados. Sem a borda acesa da tela
  de carregamento (lá ela é o reflexo da frase; aqui parecia um risco).
- Tamanhos: 512 (o dado ocupa 462 px, 7 por pixel), 192 e 180 do iPhone (2 por pixel) e o 512 **mascarável** (4 por pixel, 264 px: cabe
  inteiro no círculo que o Android recorta, com as cantoneiras de ouro à vista).
- `tools/build_logo.py` agora só gera o logo; a parte do ícone antigo saiu, para não sobrescrever o novo.
- Quem já instalou o app pode continuar vendo o ícone antigo até reinstalar (o celular guarda o ícone da instalação).

## 91. Avaliação do capítulo 1 e as decisões do Pedro sobre ela

Pedi para fazer uma avaliação crítica do capítulo 1 inteiro (ritmo, puzzles, dificuldade), feita a partir das soluções do `PUZZLES.md`, da régua
(§17) e da meta de duração (§13), sem um teste às cegas. O Pedro respondeu a quatro pontos, que **não são problema** e não devem voltar como
crítica:
- **A Memória da Casa ser o ensaio do Tribunal** (mesma lei «DOIS BOATO IGUAL VERDADE», mesmos apelidos): é de propósito. O jogador repete
  puzzles de qualquer forma.
- **O capítulo 1 chegar ao nível 9 e 10 da régua:** ele esgota a escala **só com o Fogo**. Nos capítulos seguintes a dificuldade volta a subir
  com as ferramentas novas e com a combinação delas (Fogo com Peso etc.), não com lógica mais funda. A curva antiga do §17 («o capítulo 1 termina
  no nível 5») está superada: a régua vale **por conjunto de ferramentas**.
- **Duração:** os 4 a 6 h do §13 são uma média, não um teto. O capítulo 1 pode passar disso.
- **Respostas repetidas** (QUATRO, os quatro cantos, em várias salas e constelações): não é problema que o jogador chute por hábito.

Pontos da avaliação que **continuam em aberto** (o Pedro não decidiu ainda):
1. Da sala 12 em diante, 7 dos 9 puzzles são «ler frases ANTES/DEPOIS com marcas, deduzir a ordem, acender em fila»; os puzzles de espaço,
   tempo e física (Fio, Ponte, Sombra, Chama Curta) quase somem no fim.
2. A dúvida dupla: quem anotou errado uma palavra de relação (ANTES/DEPOIS, GRANDE/PEQUENO, IGUAL) erra todas as salas de ordem sem saber
   se errou a palavra ou o raciocínio (as perguntas do dado cobrem ANTES, DEPOIS, PEQUENO e VERDADE).
3. O Fogo que Corre: a janela de 3 a 7 s faz um erro de execução parecer erro de ideia; falta uma âncora visual de tempo, como a chama
   longe da Chama Curta.
4. A abertura: o Pedro acha que ninguém leva 8 a 12 minutos até a Lousa (os puzzles do começo são simples e a leitura é a história, que
   importa). Decisão: um botão de **pular a introdução** (§92).
5. ~~Partes do `PUZZLES.md` desatualizadas~~ (corrigido no §92: o topo, a Sala 1 e a tabela das perguntas do dado).
6. O teste às cegas com pessoas que nunca jogaram: o Pedro está fazendo.

## 92. Pular a introdução (pedido do Pedro)

"O que a gente pode fazer é adicionar um botão de pular toda a introdução." Do acordar até o fim da explicação do dado (o dado no centro da
tela, logo depois de ser pego), aparece no alto, à direita, uma plaquinha de pedra «Segure para pular a introdução» (`src/ui/SkipIntro.tsx`).
- **Segurar, não tocar**, para ninguém pular sem querer: no PC, a tecla **Espaço** (o mouse está preso no jogo, não há cursor), com a tecla de
  pedra desenhada na plaquinha; no celular, **o dedo na plaquinha** (embaixo do botão de pausa). Uma faixa de ouro enche em 1 s; cheia, pula.
  Um toque curto não pula. (Segurar o Espaço com uma conversa na tela também passa uma fala: não faz mal, a abertura vai ser pulada.)
- **O que o pulo faz** (`skipIntro` em `scene.ts`): desmonta o que estiver rodando (a cena de acordar, o «Trancada.», o Escrivão lá fora e a
  câmera de cinema, o dado caindo ou caído, a explicação), cancela as falas do dado que ainda iam aparecer (`talkGen`) e o que o Poço tinha
  agendado (`ctx.introGen`), e deixa o jogador de pé no Poço com o **dado de Fogo na mão**, com as marcas da abertura (`intro`, `caiu`,
  `dado`) e os símbolos que ela mostra marcados como vistos (vão para o caderno quando ele for achado). Salva na hora.
- Quem pulou sem nunca ter visto ainda precisa saber o que fazer: logo depois do pulo, o dado pede uma vez **«ACENDER BRASEIRO»**, com o
  desenho (a última frase da explicação).
- A caixa de conversa, que passa a fala com qualquer toque na tela, ignora o toque na plaquinha.
- Testado no PC (pulando no acordar, no meio da cena do Escrivão lá fora e durante a explicação do dado) e no celular (toque curto não pula;
  segurar pula): em todos, o dado fica na mão, nenhuma cena fica presa (o jogador anda), nada aparece depois e não há erros.
- `PUZZLES.md` corrigido junto: o topo (o capítulo 1 é só o Fogo; o Peso chega no altar do Tribunal), a Sala 1 (a cena do Escrivão e o pulo) e
  a tabela das perguntas do dado (numeração atual das salas; as perguntas de IGUAL e TODOS estão prontas, mas sem gatilho).


## 93. Três salas novas no lugar das salas de ordem: A Balança, A Ponte de Frases, O Claustro do Vento (pedido do Pedro)

Da avaliação do §91 (item 1: da sala 12 em diante, quase tudo era «ler ANTES/DEPOIS e acender em fila»), o Pedro aprovou trocar três salas,
mantendo as palavras que cada uma ensina (as salas seguintes dependem delas), com um elemento que o capítulo ainda não tinha. Condição dele:
**passar por todos os verificadores e pelo cenógrafo, sem perder nenhum furo de luz, segredo, gema ou folha**. As antigas vão para a reserva,
com os verificadores (`apelidos.ts`, `FIRE_VERDADE`, `FIRE_DIZEM`). Da 12 em diante o capítulo alterna espaço e lógica: Balança, Ponte de
Madeira, Ponte de Frases, Sombra, Escuro, Lei Pequena, Fogo que Corre, Claustro do Vento, Memória, Tribunal.
- **Sala 12 · A Balança** (`rooms/balanca.ts`, `tools/verify_balanca.mjs`): a mesma rotunda de Os Apelidos. Uma balança de pedra e bronze; sete
  pesos de pedra pendurados por cordas numa viga do teto; **dois pendem embaixo de outro** por uma corda curta (queimar a de cima derruba os
  dois; a curta, só o de baixo). O dado de Fogo queima a corda (a mira de Fogo clareia a corda, `fireAim`/`fireNear`) e o peso cai no prato; o
  travessão é uma mola amortecida até o ângulo da diferença de massa (pequeno 1, médio 1,5, grande 2). Os números talhados nos pesos (GRANDE
  = UM, pequeno = QUATRO, médio = DOIS) são a armadilha de Os Apelidos em outra forma. A Casa julga no **braseirinho ao pé do poste**; o erro
  é o único jeito de desfazer (escuro, os pesos sobem, cordas frias 8 s). IGUAL é o glifo do Peso: a sala planta a ideia de peso no capítulo do
  Fogo, e paga no altar do Tribunal (§77). Ensina GRANDE, PEQUENO e IGUAL pelo efeito (os glifos da porta e o IGUAL do poste reagem).
- **Sala 14 · A Ponte de Frases** (`rooms/chapter1c.ts`, `tools/verify_ponte_frases.mjs`): as mesmas oito frases e a porta «ACENDER VERDADE» de
  O Boato Verdadeiro, mas o meio da sala é um **fosso** e cada frase acesa **ergue a sua laje**: dizer é fazer. A laje da frase falsa sobe e
  **racha quando pisada** (o jogador cai, o escuro vem, a Casa apaga as frases e ele volta à entrada; `ctx.toEntrance()`). A demonstração é a
  primeira fileira, já em cima. O caminho firme vai em zigue-zague e exige os dois boatos verdadeiros; só as confirmadas (o hábito da sala 8)
  não atravessam. **No motor** (`fire.ts`): `FireSpec.floorGap` (o chão com o buraco, as paredes e o fundo), `lock.judged` (a legenda do
  julgamento), e na `FireExtraApi` `lines()`, `lockRisen()` e `failLines()`. O `skip()` das salas julgadas na porta deixa acesas as frases
  certas e a da porta (a ponte fica em pé para quem volta). As lajes têm `userData.noPlan`: a afundada passa do fundo e não conta na planta.
  A proposta dizia «volta pela escada»; a escada não coube (a fileira da demonstração fica sempre em cima, encostada na borda), e a volta é o
  escuro da Casa, como nas outras punições.
- **Sala 21 · O Claustro do Vento** (`FIRE_VENTO`, `claustroExtra`, `buildWind` em `rooms/chapter1b.ts`; `tools/verify_vento.mjs`): o mesmo claustro,
  a mesma lei e a mesma ordem (1, 5, 2, 3, 4), a mesma constelação C6 e a **gema c6**. Os estandartes ficam em **gaiolas de ferro** penduradas sob o
  telhado das galerias (o dado não chega; elas param abaixo dos frisos da C6) e o fogo chega pelo **vento**, que gira em ciclo (fundo,
  esquerda, frente, direita; 6 s cada; o cata-vento na estela da fonte aponta). Três **fogaréus** no pátio soltam fagulhas por 4 s, que voam a
  ~3,2 m/s numa faixa (larga no grande) e põem fogo nos estandartes que alcançam; queimar dois faz a Casa abafar os fogaréus e pendurar tudo
  de volta. Só o fogaréu da esquerda da fonte, no vento para o fundo, queima o boato certo sozinho (~6 s por volta). Mudanças de lugar: o 5º
  estandarte passou para entre as colunas 6 e 7 (antes ficava dentro da coluna do meio da frente) e os braseiros UM e DOIS foram um pouco
  para o fundo (os fogaréus ficam a quase 2 m deles).
- **O que foi conferido** (a condição do Pedro): os 21 verificadores passam (os três novos e os das salas antigas, que ficam na reserva); a
  foto do mundo antes e depois (`__mdd.rooms()`, `skyHoles()`, `footprints()`): as 24 salas nos mesmos lugares, giros e portas, os **6 furos de
  luz** nas mesmas salas e pontos (nenhum estava nas salas trocadas), as plantas iguais (a da Ponte de Frases ficou dentro da antiga); as
  gemas do capítulo continuam três (Cisterna, Ala do Papel, C6) e as folhas p2 a p18 continuam nas mesmas salas (nenhuma estava nas trocadas).
  Os nomes novos foram para `tools/planta/salas.json` (a planta regenerada só trocou os nomes), `gems.ts` (c6), `quiz.ts` (as perguntas 6 e 8
  passam a vir depois da Balança e da Ponte de Frases) e os verificadores de vocabulário e de constelações.
- **A revisão do cenógrafo** (leitura e acabamento, sem mexer em regra, número, posição de puzzle nem planta; os três verificadores e os testes
  de solução e de erro passam como antes). **Balança**: os números dos pesos agora são talhados como as inscrições (sulco escuro e cal
  branca, dentro da face: antes o desenho era maior que a face e os pontos pareciam rebites nas quinas); a viga em madeira clara com cintas de
  ferro e um olhal em cada corda (no teto escuro as cordas pareciam sair do nada; o olhal do peso de baixo fica preso no de cima, e cai com
  ele); o braseirinho ganhou pé e capa de pedra lavrada, borda de bronze, carvão e **a mesma brasa pulsando dos soquetes das frases** (era um
  ponto parado de 6 cm), e uma luz quente enquanto a Casa julga; soco e cornija nos arcos da rotunda, fuligem acima das quatro tochas, chão gasto
  da entrada à balança e da balança à porta, sombra de contato no pé. **Ponte de Frases**: o fosso agora se lê da entrada: as paredes do
  buraco e os lados das lajes escurecem para baixo (cor por vértice), o tampo de cada laje escurece lá embaixo e clareia conforme sobe, cada
  laje tem uma quina lavrada (lê-se qual é qual), as duas bordas ganharam uma capa de pedra lavrada que desce para dentro do fosso, o fundo é
  carvão com brasas nas frestas (sem luz) e saíram as duas luzes vermelhas do fundo (viravam dois círculos acesos e clareavam o buraco); o
  rodapé e a sombra do pé das paredes não passam mais por cima do fosso (desenhavam a linha do chão continuando). **Claustro do Vento**: o
  bordado dos estandartes ficou grosso (`makeCloth` ganhou `thick`; só nesta sala) e as gaiolas têm metade das barras (o texto aparece entre
  elas; o dado continua sem passar), e as peças das gaiolas vão juntas numa malha (de ~500 para ~300 desenhos olhando o pátio); o cata-vento é
  de bronze, maior, com quatro hastes fixas de referência; folhas secas (pontos pardos, nunca laranja) correm pelo pátio a favor do vento o
  tempo todo; os fogaréus viraram cestos com aro e garras, com carvão em monte e **a brasa pulsando** enquanto apagados, e o poste barra o
  jogador (antes só o dado). A brasa dos soquetes (`emberTexture`, `fire.ts`) agora é exportada e é a mesma nos três lugares.

## 94. O enigmista; a Ponte de Frases sem o atalho de pisar; o tempo do Fogo que Corre; as perguntas de IGUAL e TODOS (pedidos do Pedro)

- **O agente de puzzle** (`.claude/agents/enigmista.md`): o Pedro pediu que todo puzzle feito ou corrigido passe por um agente de puzzle, que não
  existia (o cenógrafo é de arte e level design). O **enigmista** projeta e confere: solução única num verificador (`tools/verify_*.mjs`), dedução e
  não sorte (mede o custo de testar à força, acender tudo, chutar), o que o erro ensina, a língua, a régua (§17) e janelas de tempo com âncora que
  se vê. Ele projetou as duas mudanças abaixo e conferiu a implementação.
- **A Ponte de Frases sem o oráculo** (sala 14, `rooms/chapter1c.ts`): na 1ª versão (§93), pisar numa laje dizia se a frase dela era verdadeira, e
  dava para resolver acendendo uma por uma e pisando, sem entender VERDADE (o Pedro: "a ideia continua a mesma, mais orgânica, que não dependa só
  de sorte; o jogador nem aprende o que está querendo dizer"; e "aumentar o tempo de punição não é solução"). Agora **a ponte é uma peça só**: as
  lajes erguidas se travam e dá para andar nela à vontade; **a Casa pesa a ponte quando o jogador pisa na última fileira**, e qualquer mentira acesa
  (em qualquer lugar) derruba a ponte inteira. Ela **não diz qual frase mentiu: cita as confirmadas que a mentira nega** (a luz corre por elas no
  tremor e, quando a luz volta, por mais 6 s, a luz correndo por elas de novo e de novo; `FPF_CITA`, `CITE_S`). O erro ensina: comparar as citadas com o que se acendeu leva à mentira por uma cadeia de 1 ou 2
  passos. A grade passou a **2 × 5** (fileiras de 3 m; a sala e o fosso não mudaram) com seis boatos (três verdadeiros, três falsos) e as mesmas
  três confirmadas (ordem 3, 1, 2, 4). A **abertura** ensina a regra sem custo: a sala começa com a ponte inteira acesa (a ponte de quem veio antes),
  que aguenta até a última fileira, cai e cita as três confirmadas. O custo de chutar (`verify_ponte_frases.mjs`): pisar não responde; chutar rota
  custa 2,5 quedas em média; acender tudo e ir apagando, ~31; deduzir, nenhuma. Motor: `api.cite(idx, secs)` (a luz da frase sem acendê-la),
  `api.setLines(on)`, `extra.judgeFail(lit)` (o erro da porta também cita) e `BurnLine.pulse(silent)` (a frase já acesa repete a luz; só a corrida
  que a Casa dispara soa, as repetições são mudas). O frio da queda é de 1 s (`failLines(1)`): só barra um dado em voo enquanto a ponte cede (um frio
  maior fazia a 1ª frase da volta ser recusada). Na conferência, o enigmista achou e fechou três buracos: andando ou correndo dava para sair da
  última fileira antes de a ponte ceder (0,7 s de tremor), e da borda da porta pôr um pé na fileira 4 virava o oráculo de novo, sem queda; agora,
  enquanto a Casa pesa, a borda não recebe ninguém. A Casa espera a cena do dado queimando acabar para pesar (a mentira chega a brilhar). E a
  citação se repete quando a luz volta. A estratégia "testar de cima da ponte, um boato de cada vez" custa 3 quedas, sempre: é trabalho, não sorte.
- **O tempo do Fogo que Corre** (sala 20, `fogoCorreExtra`): a janela de 3 a 7 s não tinha referência que se visse (§91, item 3). Agora **o braseiro do
  centro é menor e queima menos** (a regra da Chama Curta: o tamanho diz quanto dura; `FC_BURN`: 6,5 s cada, o centro 5,75 s), a chama de cada
  braseiro encolhe devagar enquanto queima (até ~62%) e **morre** no último 1,5 s (treme, encolhe de vez, solta fumaça e o glifo TEMPO pulsa só aí).
  A janela é de ~2,8 a 8,4 s e o centro é o primeiro a morrer, aos 4,25 s. Na conferência, o enigmista mediu no navegador que o dado que ACENDE volta
  à mão ~0,2 s depois (a cena de 0,3 s para o relógio da sala), e não 2,45 s: com o centro a 4,5 s a janela começava no meio do tempo de quem acende
  o 6 com pressa, e a mesma ideia dava certo ou errado conforme a mão. Com os tempos novos **a pressa erra sempre** (0,7 s de sobra; o 7 aceso junto
  com os cantos mostra por quê) e quem espera um sinal da sala acerta: o último canto acender (0,75 s de folga), o centro começar a morrer (2 s) ou o
  centro apagar (0,8 s). Os cantos 0 e 8 começam a morrer aos 7 s, o aviso de "tarde demais". No celular, quem leva ~1,8 s para mirar com pressa já
  cai na beira da janela (o verificador avisa). Ele confere que o jogo usa os mesmos tempos.
- **As perguntas de IGUAL e TODOS** (`quiz.ts`): estavam prontas e nenhuma sala as chamava (o verificador de vocabulário já contava com elas). IGUAL
  vem na chegada ao pé da Escadaria (`Room.calm` em `respiro4.ts`; a saída dela dá direto na passarela da Biblioteca, sem corredor) e TODOS no
  corredor depois da Memória, antes do Tribunal.

## 95. O trailer do começo do jogo (pedido do Pedro)

O Pedro pediu um trailer "épico, cinematográfico", só com o começo por enquanto, para melhorar depois. Ele dura 1min18, em 1080p e 24 quadros por
segundo, e é todo gravado do jogo de verdade (`tools/trailer/`, ver o README de lá). Um relógio virtual faz cada quadro andar exatamente 1/24 s, então a
gravação não trava nem pula. A **câmera do trailer** (`__trailerCam`, só em desenvolvimento, em `scene.ts`) assume a imagem nas tomadas fora da
abertura. Os ganchos de teste ganharam `sockets(i)` e `w(i, x, y, z)`. O roteiro:
- o preto, e o olhar que sobe do chão do Poço até a luz;
- o acordar, com as falas em legenda na fonte do jogo: «Caí? Ou me jogaram?», «Luz, lá em cima. Alto demais.», «Trancada.», «...Tem alguém aí?»;
- o Escrivão chega e se debruça; VOCÊ VIVER ? · EU DAR DADO · VOCÊ LER em glifos; a mão, a queda com a câmera embaixo do dado, o baque e o preto;
- o dado no chão falando em balões, o rosto dele grande, e o 1º fogo de perto (o dado queimando na brasa);
- uma montagem: o fogo correndo nas canaletas, a corda da Balança queimando e o peso caindo no prato, as fagulhas no vento queimando o estandarte
  do boato, uma frase acendendo e a laje subindo do fosso, e a ponte de quem veio antes desabando;
- o preto, e o título «SENTENÇA» com o triângulo ACENDER, EM BREVE e Cinco Riscos.

A **trilha** é composta com as gravações do próprio jogo: contrabaixo, coro, harpa, celesta, sino, tímpano e cordas do FluidR3, mais os efeitos CC0.
`renderAudio` ganhou as operações `note` e `sample`, e o passo caiu para ~11 ms, para os golpes caírem no corte. O desenho da trilha:
- um grave que respira e gotas no Poço;
- vento, passos e um sino quando o Escrivão aparece;
- a celesta nas falas em glifos;
- na queda, cordas subindo e um rufo de tímpano até o baque, depois silêncio;
- na montagem, um pulso de cordas, com um golpe em cada corte e o som de cada sala;
- no título, o gongo e o coro.

Os efeitos continuam sendo coisas físicas: fogo, pedra, corda, vento.


## 96. Leitura e acabamento na Ponte de Frases, na Balança e no Claustro do Vento (cenógrafo, pedido do Pedro)

As sugestões que ficaram da conferência do enigmista (§94) e da revisão do cenógrafo (§93). Nenhuma regra, número, posição de puzzle, furo, segredo,
gema ou folha mudou; os 21 verificadores passam e as três salas se resolvem no navegador como antes.
- **A Ponte de Frases** (`rooms/chapter1c.ts`):
  - **As travas.** A ponte é uma peça só, e agora isso se vê: em cada junta entre duas lajes erguidas que a Casa pesa (a demonstração não entra) assenta
    um grampo de bronze escuro em cauda de andorinha, a peça que se embute atravessando a junta de dois blocos (dois em cada junta entre fileiras e
    dois na junta do meio; 20 numa malha só, `InstancedMesh`). Ele desce na junta 0,22 s depois de a 2ª laje chegar em cima, sai quando uma delas desce
    (a frase apagada), chacoalha e dá um lampejo pálido de metal forçado no tremor (nunca a cor das brasas) e, quando a ponte cede, salta e cai no fosso.
    O bronze tem recuo de profundidade para ganhar da quina clara das lajes (um plano por cima do tampo, que antes cobria metade dele).
  - **A ponte prende o pé.** O motor ganhou `ctx.shake(k, secs, hold)` (`types.ts`, `scene.ts`): uns milímetros de câmera e um quase nada de giro, que
    somem no fim; com "reduzir movimento", não treme. `hold` prende o passo enquanto treme. Nos 0,7 s em que a Casa pesa, o tremor cresce (0,35 → 1) e o
    passo anda a 20%; quando ela cede, um tranco (1,6). O dado da mão treme junto (`dieReact('shake')`) e um pó cor de pedra sobe das juntas travadas e
    escorre da beirada da borda da porta para o fosso (uma nuvem quando cede; `Points`, 160 grãos, que apagam no escuro da Casa). A borda continua
    fechada por `rects()`, como no §94: o que mudou é que o jogador sente a ponte segurar em vez de bater numa parede que não se vê.
  - **A citação se lê de longe.** Cada frase que a Casa pode citar (as de `FPF_CITA`: UM ANTES DOIS, UM DEPOIS TRÊS e QUATRO DEPOIS DOIS) tem uma luz de
    verdade 1,4 m fora da parede e acima dela, que acende quando a Casa aponta (`citeNow`, junto com `api.cite`) e apaga devagar: da entrada, a citada do
    fundo vira uma mancha quente na parede, e não um pontinho dourado. É luz na pedra, não faixa atrás da escrita (§58): o glifo continua sendo o que
    brilha, e o mais claro cai acima dele. A força é firme (46) e o alcance curto (2,6 m; a vizinha recebe uns 5%): medido com `__mdd.lights()`, com a
    força das frases (4 a 11) a citada do fundo nunca ganhava uma das luzes emprestadas vista da entrada (a 12ª vaga tem nota ~0,1); a 46, ganha sempre.
  - **No erro da porta, as citadas ficam atrás do jogador.** Quando a luz volta, o dado da mão MOSTRA a citada mais perto (`ctx.dieLook` por 5 s). O
    motor ganhou o caso de um ponto atrás da câmera: o dado se inclina todo para o lado dele, "por cima do ombro" (antes a projeção invertia o lado).
    O som das citadas vindo de trás fica com o sonoplasta.
  - **O custo dos lampiões com sombra** (medido andando na ponte, 3 idas e voltas, Chromium sem placa de vídeo; vale a proporção, não os ms): Altas no
    PC, 4 lampiões com sombra ~215–230 ms por quadro, ~870–890 desenhos; 2 lampiões (o 2º e o 4º) ~210 ms, ~860–910 desenhos; nenhum ~180 ms, ~610
    desenhos. Médias no celular (o padrão de lá), 4: ~133–136 ms, ~650–670 desenhos; 2: ~131–134; nenhum: ~126 ms, ~650. O motor tem um número fixo de
    luzes com sombra por opção e refaz até 2 (Altas) ou 1 (Médias) mapas por quadro quando o jogador se mexe: dois lampiões em vez de quatro não
    economizam nada, e sem nenhum a ponte perde a sombra do jogador e a das lajes no fosso (~15% nas Altas; nas Médias, nada que se meça). **Ficam os
    quatro.** O gancho `__pfLamps([1, 0, 1, 0])` liga e desliga cada um para medir de novo.
  - **Os sons** (do sonoplasta, `audio.ts`; `AUDIO_VERSION` 9). São só pedra, ferro e mecanismo, montados das gravações CC0 que o jogo já tinha (`tools/build_audio.py`, 4ª leva):
    - `'bridgeRise'`: o arrasto da laje subindo, sem o baque e sem o violoncelo do pilar. Antes era o `'rise'`, que fazia a "Casa aceita" até para a laje de uma mentira.
    - `'bridgeLock'`: a trava assenta 0,22 s depois de a 2ª laje chegar em cima; várias no mesmo quadro tocam um som só.
    - `'bridgeHold'`: no lugar do `altarCrack`, as travas mordem e a pedra range nas juntas, trepidando no ritmo do tremor, de t = 0 até t = 0,7 s.
    - `'bridgeBreak'`: quando ela cede, as travas estalam, as lajes raspam e batem no fundo (aos 0,44 s, o tempo da queda), e o entulho e as travas assentam.
- **A Balança** (`rooms/balanca.ts`): o número talhado agora está nas **quatro faces de pé** de cada peso (em cima e embaixo, a pedra lisa): de lado, na
  rotunda, o peso não dizia o nome. O **fiel** foi refeito: a agulha de ferro escuro ficou mais grossa (7 cm) e mais comprida (a ponta anda mais), contra
  um **mostrador** de pedra lavrada clara numa haste, com a marca de ouro do meio logo acima da ponta; uma agulha em cada face, para ler da entrada e do
  lado da porta (antes, de trás, a haste a escondia). Pendendo, a agulha sai de baixo da marca; IGUAL, a ponta fica embaixo dela. Tamanhos, massas,
  posições e cordas não mudaram.
- **O Claustro do Vento** (`claustroExtra`, `rooms/chapter1b.ts`; vale também para Os Que Dizem o Mesmo, na reserva): a passagem de 63 cm junto aos
  fogaréus era a **colisão quadrada da bacia redonda** da fonte (2,9 m de lado): nas diagonais ela sobrava 1 m além da pedra, justo onde ficam os dois
  fogaréus do lado, e o jogador esbarrava no ar. Agora a bacia é redonda também na colisão (cinco retângulos cruzados com as quinas no círculo, para o
  jogador e para o dado): a passagem é a que se vê, ~1 m na parte mais justa (junto ao pé do poste) e mais larga logo adiante. Os fogaréus, as gaiolas,
  os estandartes e a estela não se mexeram; o dado que cai na quina antiga agora vai ao chão, e não fica flutuando nela.

## 97. A galeria do Escrivão, atrás da janela de grade dos Nichos (cenógrafo, pedido do Pedro)

O Pedro mandou uma foto do celular: pela janela de grade do Corredor dos Nichos (sala 5, trecho C), onde o Escrivão passa andando, via-se um vazio
preto, um chão chapado e uma parede de tijolo com três tochas, com cara de cenário inacabado. Agora é uma galeria de verdade
(`src/scene/rooms/galeriaEscrivao.ts`, chamada por `respiro1.ts` no lugar dos quatro planos de antes). Não mudaram: o caminho e a velocidade dele
(x = −13, chão a 0,2 m, 8 m em 9 s), a janela e as barras (§78), a mini cena e quando ela dispara, os segredos da sala (as folhas, o nicho vazio, o
reflexo da Cisterna, a gema), a planta e o furo de luz.
- **A arcada de frente para a janela.** Cinco tramos de 3,4 m com abóbadas de aresta (as peças de `arch.ts`, como na Galeria dos Condenados, §65):
  quatro colunas redondas com arcos de aduelas entre elas, o tramo do meio bem na frente da janela, e arcos entre os tramos que nascem das colunas
  e de mísulas na parede do fundo. A face de fora da arcada é mais escura (nenhuma chama a alcança e a luz ambiente desta sala é forte): ela vira a
  moldura escura, e o olho vai para o claro de dentro dos arcos. Embaixo, uma mureta baixa entre as colunas (26 cm: da janela, não tapa os pés dele).
- **Ele aparece, vira o capuz e some entre colunas.** Visto da janela, ele surge saindo de trás da coluna da esquerda (o aparecer pontilhado fica
  meio escondido por ela), atravessa o arco do meio, vira o capuz para o jogador ali e passa para trás da coluna da direita perto do fim da mini
  cena (os últimos ~0,4 s dela); some no tramo seguinte, na frente do atril.
- **A luz desenha ele.** Duas tochas na parede do fundo (antes três): uma no tramo em que ele aparece e outra no tramo do meio, 0,9 m adiante de onde
  ele vira o capuz. A parede atrás dele fica clara e ele, escuro na frente dela, com os olhos acesos. Poças de luz no chão, fuligem acima de cada
  tocha. As tochas de lá só valem com o jogador no corredor (no pátio, com intensidade zero, não disputam as luzes emprestadas) e alcançam 7 m
  (não clareiam o corredor através da parede).
- **O caminho é dele.** No chão de lajes, uma faixa gasta, mais clara no meio, exatamente onde ele anda. No tramo onde ele some, o **atril** (o
  mesmo modelo da Biblioteca, onde fica o escritório dele) com um livro aberto, e numa mísula ao lado três velas, uma acesa (uma luz fraca, de 3 m).
- **As pontas e o vão.** A galeria termina, dos dois lados, numa parede com uma porta escura (o caminho dele continua no escuro, e não num corte).
  A beirada da galeria é uma fiada de pedra lavrada em balanço sobre mísulas; a parede de arrimo, recuada, some no preto até uma água parada 2 m
  abaixo. O peitoril esconde quase toda a água: quem se debruça na grade e olha para baixo vê, nela, as duas chamas de cabeça para baixo, tremendo.
  Lá em cima, o teto do vão quase preto. A janela ganhou espessura por fora (ombreiras, peitoril e verga de 30 cm, atrás da grade, sem mudar a
  abertura de 1,6 × 1,7 m).
- **Custo.** As peças paradas viram 14 malhas, uma por material (os objetos do atril juntados pelo `bakeProps`). Medido na janela:
  ~72 desenhos e ~19 mil triângulos (antes ~48 e ~9 mil); no pátio, o mesmo de antes (~355). A pegada da sala no mapa é a mesma (até x = −15);
  ela só desce mais (o fundo do vão, y = −2,2, antes −1,2), num lugar onde não há sala nenhuma embaixo.
- Testado no navegador (PC 1920×1080 e celular 844×390): a mini cena inteira com ele passando, a galeria de vários pontos do corredor, os reflexos.
  Não testado num celular de verdade.
- **Quando a câmera vira para ele** (pedido do Pedro: "apenas quando o jogador estiver totalmente em frente a grade"). A 1ª passagem, a da mini
  cena, só começa com o jogador NA janela (a menos de 0,6 m do eixo dela, entre as barras de fora, e na metade do corredor junto da janela) e
  OLHANDO para a grade (até ~40° de lado; `ctx.aim()`). Antes bastava passar perto, de lado ou de costas, e a câmera virava sozinha. Testado:
  de lado, de costas, 60° de lado, 1,1 m para o lado e longe demais, nada; de frente, a câmera acompanha o capuz. Depois da 1ª vez, ele só passa,
  sem cena, em qualquer ponto daquele trecho.

## 98. Três idiomas: português, inglês e espanhol (pedido do Pedro)

Pedido: "fazer com que o jogo esteja disponível no idioma do inglês… inglês e espanhol… a partir de agora… tudo que a gente colocar no jogo tem
que ter todos os idiomas, os 3… O jogador pode escolher ele assim que começar o jogo… Ou nas configurações."

- **A regra.** Todo texto que o jogador lê existe nos três: interface (menus, configurações, pausa, créditos, carregamento, avisos de ação, botões
  do celular, dicas), legendas e subtítulos de sala, pensamentos, o caderno inteiro (capa, índice, cabeçalhos, tutorial), as folhas dela, os
  textos, as perguntas do dado e os significados das respostas. O que **não** se traduz: os **glifos** dos Contáveis (a língua do mundo; o dado e
  o Escrivão só falam neles), o nome do jogo «SENTENÇA» e o da editora «Cinco Riscos» (marcas; o Pedro pode mudar isso).
- **Como.** `src/lang.ts` (sem dependências) tem `Lang`, `LANGS`, `guessLang()`, o tipo `Tx = { pt, en, es }`, `Text = string | Tx` e
  `T(pt, en, es)`; `src/i18n.ts` reexporta e soma `tx(texto)` (o idioma de agora, na hora de mostrar) e `useLang()` (React redesenha quando
  muda). O TypeScript cobra: um `Tx` sem um dos três não compila. O texto vira string **na hora de mostrar**, não na hora de criar: `ctx.caption`,
  `ctx.say` (a caixa de conversa resolve), os rótulos de ação (a cada quadro), as páginas do caderno (`pages.ts`; o livro se redesenha quando
  o idioma muda). Por isso trocar o idioma no meio do jogo muda tudo na hora, inclusive o caderno aberto.
  - `lang.ts` existe separado porque `story/config.ts` (onde o idioma é guardado) precisa de `T`, e o `i18n.ts` importa `config.ts`: com os
    dois se importando, a ordem de carga deixava `T` sem valor e a página ficava em branco.
- **Nomes de sala.** O `name` de cada sala continua em português: é a CHAVE da planta, dos saves, das gemas, das perguntas e do mapa. A tradução
  fica em `src/story/roomnames.ts` (`ROOM_NAMES`, `roomTitle("Sala N · X")`) e só vale na tela. Sala nova = linha nova lá.
- **Perguntas do dado.** As opções continuam guardadas pela chave em português (o save não muda); `optLabel(chave)` mostra no idioma
  (`MEAN` em `quiz.ts`), e a anotação que a resposta acrescenta ao glifo é escrita no idioma de quando se respondeu.
- **O caderno.** Os rótulos das abas do mapa traduzem só na tela (térreo/subsolo: T e S, G e B, B e S). A capa «CUADERNO» e «NOTEBOOK» têm 8
  letras: a etiqueta alarga 6 pixels e o passo das letras aperta 1. As folhas dela foram traduzidas pelo `narrador` cabendo nas mesmas 13
  linhas de 16 letras. A fonte do caderno (`src/book/font.ts`) e a da interface (`public/fonts/mdd-pixel.otf`, `tools/build_font.mjs`)
  ganharam ¿ e ¡ (o ? e o ! girados meia volta) e os acentos do espanhol.
- **A escolha.** Na 1ª vez que o jogo abre (`langChosen` falso), antes da abertura da editora, uma tábua de pedra pergunta nos três
  («Escolha o idioma / Choose your language / Elige el idioma») com o idioma do aparelho já em cima e em ouro (`LanguagePick` em `Menus.tsx`).
  Depois, em Configurações → Idioma. `?lang=pt|en|es` fixa o idioma (testes, trailer: `tools/trailer/` grava em português, `TRAILER_LANG` muda).
- **O verificador.** `tools/verify_i18n.mjs` lê os arquivos do jogo e acha texto solto em português (strings com cara de frase fora de um
  `T(...)`, e texto no JSX). Não conta: chaves (nomes de sala, ids, palavras do léxico), mensagens de erro e de console, código de shader e as
  linhas marcadas `// i18n-ok` (o que não é texto para o jogador). Ficam de fora as salas da reserva que não estão no jogo. Também fica de fora o
  teste de desempenho (`?bench=1`, §102): é ferramenta nossa, e o relatório dele é para colar na conversa. Roda junto com os
  outros `verify_*.mjs` antes de cada commit.
- **Daqui em diante:** nada entra no jogo só em português (CLAUDE.md, "Convenção para textos"; as regras dos subagentes também dizem isso).

## 99. Polimento: a neblina lá fora, o fogo e a luz forte (cenógrafo, pedido do Pedro)

"Melhorar o visual do jogo, mantendo todas as coisas, só deixar mais polido: sombras, efeito do fogo... Na cutscene inicial, o lado de fora como
uma neblina, estilo Silent Hill, para que o jogador não veja nada lá fora, se existe ou não existe, e deixar mais místico."

**A neblina** (abertura, os planos de fora do poço; `rooms/vestibulo.ts` e `blendAtmosphere`/`updateScribeDrop` em `scene.ts`):
- Lá fora a névoa é clara e fechada (`#8e8c9e`, de 0,8 m a 8,5 m): a 8 m já não se vê nada. O céu deixou de ser céu: é a mesma névoa, mais
  clara no alto e da cor exata da névoa embaixo, então não há horizonte. As torres escuras da Casa saíram (não se sabe o que existe lá fora).
- 38 véus de névoa em pixel (24 no ar, 14 em bancos rasos no chão) andam devagar em volta da boca do poço, e uma cinza clara cai sem parar
  (170 pontos, como em Silent Hill).
- O Escrivão vem de mais longe (`SCRIBE_FROM` de (-2,7; 2,9) para (-3,9; 4,2)): ele SAI da névoa, primeiro como uma sombra com os dois olhos
  acesos, e o pano dele só ganha cor perto da mureta (nos planos de fora o material dele entra na névoa; os olhos e o halo não). O corte para
  baixo espera ele se debruçar (1,3 s depois de chegar), como antes.
- O contorno do pós-processo some junto com a névoa (`uEdgeFog`): sem isso, quem estava longe virava um "fantasma desenhado a lápis".
- A luz lá fora é difusa (o sol não atravessa a névoa): `outdoor` de 1,9 para 1,25 e a ambiente lilás.
- Visto de baixo, pela boca do poço, nada mudou (é a mesma luz fria).

**O fogo** (`flameFrames` em `textures.ts`, `kit.torch`, `brazier.ts`, `makeTorch` em `firegrid.ts`):
- A chama era 3 quadros de 10 × 8 com o amarelo em cima e o vermelho embaixo (de cabeça para baixo, uma gota). Agora são **8 quadros**: o pé
  é o mais quente (miolo branco-amarelo), o corpo laranja, as pontas vermelhas; o corpo balança e afina, as línguas sobem tortas e de vez em
  quando uma ponta se solta. Dois tamanhos: a **alta** (12 × 18) nas tochas e nos braseiros, e a **baixa** (12 × 10) nas chaminhas de
  lampião, nos soquetes e no fogo que corre nas canaletas, que já têm o tamanho medido (nenhum desses mudou de tamanho).
- A chama do braseiro fica presa nas brasas (cresce para cima e, quando está acabando, encolhe para dentro da cesta em vez de boiar). A da
  tocha fica no alto do cabo; o **ponto de referência** das tochas não mudou (as distâncias das escritas, do teto e do toque do dado são as
  mesmas). Cada braseiro e cada tocha anda no seu passo, e a chama estica um pouco junto com a oscilação da luz.
- Um **brilho no ar** em volta de cada chama acesa (`kit.flameGlow`: um disco quente pontilhado, somado, sem névoa e sem gravar profundidade)
  acompanha a força da luz; apagada, some. Tocha tirada pelo `clearTorches` não brilha.
- Aceso e apagado continuam se lendo igual (a chama só aparece acesa; nada mudou na regra).

**A luz forte** (pós-processo e tochas):
- Perto de uma chama a parede "estourava" num creme chapado do tamanho de uma pedra, com um anel vermelho duro em volta, e a chama sumia no
  meio. Duas causas, dois consertos:
  1. O ponto de luz da tocha ficava a 45 cm da parede; com a luz caindo com o quadrado da distância, a pedra logo atrás recebia umas 20 vezes
     a luz do chão. Agora fica a 80 cm (`TORCH_LIGHT_OUT` em `kit.ts`): a parede clareia por igual e o resto da sala quase não muda.
  2. O pós-processo cortava cada canal seco no 1. Agora há um **ombro** (`shoulder` no shader, só no mundo, nunca na interface): cada canal
     entra numa curva macia a partir de 0,7 (1 → 0,88; 1,5 → 0,94; 3 → 0,98). O vermelho enche primeiro, depois o verde: a cor passa de
     laranja a amarelo e a branco aos poucos, como numa foto de fogo, e a pedra continua desenhada onde a luz é forte. Abaixo de 0,7 (quase
     tudo na tela) nada muda. Foram testadas outras duas curvas que guardam o matiz (escalando os três canais juntos): o tijolo vermelho
     perto da chama ficava laranja "radioativo" e o miolo puxava para rosa; ficou a de cada canal. (`uShoulder = 0` volta ao corte, para testes.)
- Custo: 5 a 10 desenhos a mais por sala (os brilhos), sem diferença medida de quadros por segundo.

Testado: a abertura inteira gravada quadro a quadro (a névoa, o Escrivão saindo dela, o corte, a vista de baixo), as salas com fogo de perto
e de longe (Lousa, Galeria, Apelidos, Tribunal, Biblioteca, Vestíbulo, Boato Verdadeiro, Lei Pequena, Confirma, Fio) antes e depois, no PC
(1280 × 720) e no celular (844 × 390), sem erros no console.

## 100. Vida, luz e arquitetura: o mundo deixa de ser caixa (cenógrafo, pedido do Pedro)

"Pode sim mudar as arquiteturas na sala dos puzzles, sem mudar puzzle nem nada. O escuro de verdade é legal. O mundo reagir na imagem, o dado
levantando poeira, pó do teto, achei muito bom. Vida pequena no ar: gotas caindo, o ar tremendo em cima das brasas, algum pequeno animal que
apareça no fundo. Rastros de quem já passou. A neblina de fora voltar em alguns lugares. Onde tem os poços no topo, o buraco com a luz, ver a
poeira flutuando: não aquelas bolinhas grandes, uma poeira mesmo. Sombras e o fogo ainda têm como melhorar. E janelas em algum lugar, como
na sala 2: no capítulo 1 e no 2 ainda se está na superfície do dado. A cor: por capítulo, mudando aos poucos conforme o jogador avança."

**Regra geral** (vale para tudo abaixo): nada disto muda solução, alcance, tempo, nem o que o jogador precisa ver, acertar ou ler. Onde havia
dúvida, a peça saiu (ver "o que ficou de fora"). Os 21 verificadores de puzzle continuam passando.

**1. O feixe de luz e a poeira fina** (`src/scene/fx.ts`: `lightShaft`, `fineDust`, `sunBeam`)
- A luz que entra por um furo do teto ou por uma fresta agora SE VÊ no ar: um tubo somado por cima da cena, forte no miolo e sumindo nas
  bordas, mais forte em cima, com listras lentas. É fraco de propósito (o pontilhado e a paleta o desfazem em degraus de pixel). O cone de
  antes, de cor chapada, virava uma coluna cinza sólida e tinha sido tirado.
- A poeira: cada grão é UM pixel da imagem do jogo (as "bolinhas" tinham 2 × 2, eram ~40 e todas iguais). São 150 a 200 por feixe, cada um
  com o seu brilho, e cada um CINTILA no seu tempo, como poeira que gira na luz. Tudo animado no shader (um relógio só, `fxClock`): nenhuma
  conta por grão no processador, um desenho por feixe.
- Onde: os 6 furos redondos (Poço, Lousa, Fio, Cisterna, Banhos, Biblioteca), a Escadaria, as frestas do Vestíbulo e da Galeria, e as
  janelas novas. O `kit.beamDust` e o `beamMotes` de antes agora chamam isto. No escuro da Casa, feixe e poeira apagam junto (`fxDim`).
- A luz dos furos faz SOMBRA de verdade, de cima para baixo (o motor empresta um mapa de sombra quando o jogador está perto).

**2. O mundo reage na imagem** (`src/scene/puffs.ts`; antes só o som dizia estas coisas)
- A pancada do dado levanta POEIRA no ponto do toque, espalhando rente à superfície (chão, parede, coluna); mais forte, mais poeira.
- O dado de Fogo deixa BRASAS para trás no voo; quando o fogo pega (braseiro, tocha, frase), um sopro de FAGULHAS.
- A sala RESOLVIDA estremece: fios de pó caem do teto em volta do jogador (o motor procura o teto com raios; a céu aberto, nada cai). A
  porta que abre solta o pó da verga.
- Um desenho só, até 260 grãos reusados. A poeira pega a luz da sala e some no escuro; a fagulha é luz somada.

**3. Vida pequena**
- FUMAÇA em todas as tochas de enfeite (`smokePoints`, um desenho por sala; antes só duas tochas do Vestíbulo tinham, com cinco desenhos
  cada). O tufo é pontilhado e escuro de verdade: a parede atrás da chama recebe luz muito acima de 1 e um véu fraco não aparecia.
- MARIPOSAS: um ou dois pontinhos claros em volta de uma tocha em cada três, tortos e rápidos, pousando de vez em quando.
- O AR QUENTE: em cima de cada braseiro aceso (até 4, os mais perto), as linhas da imagem escorregam um pixel para os lados, em ondas que
  sobem (no pós-processo; só treme o que está ATRÁS da coluna de ar). `Emitter.hot`.
- GOTAS: onde a sala já dizia que pinga (`ambience.drips`, que era só som), o motor acha o teto e põe a gota que cresce, cai e abre um
  anel numa pocinha.
- A luz de toda chama oscila uns 10%, em três ritmos (eram 3%: parecia lâmpada). "Reduzir movimento" desliga.

**4. Os bichos** (`src/scene/critters.ts`; figuras 2D em pixel, sempre longe, sem som)
- O RATO: corre rente a uma parede, de uma toca a outra (dois arquinhos escuros no rodapé), às vezes para e fareja. Só sai com o jogador a
  mais de 4,5 m da corrida, foge mais depressa se ele chega perto, e demora de 30 s a mais de 1 min para voltar. Nas salas de fogo o
  construtor escolhe sozinho o trecho de parede mais comprido sem nada encostado (confere as caixas de colisão e SONDA a sala com raios:
  parede na frente, chão embaixo). Hoje em 10 salas.
- O MORCEGO: cruza o alto de três salas altas (a Escadaria, o fosso da Ponte de Madeira, o Átrio da Biblioteca), com um mergulho no meio.
- A graça é o jogador achar que viu alguma coisa: aparecem de vez em quando, nunca em laço.

**5. A arquitetura das salas de puzzle** (`src/scene/rooms/dress.ts`, `FireSpec.vault` e `FireSpec.windows`)
- As salas do construtor `fire.ts` eram caixas iguais: quatro paredes e um teto chato e escuro. Cinco ganharam ABÓBADA de berço de tijolo
  com arcos de pedra lavrada sobre mísulas (a gramática da Lousa, o quadro de estilo): A Casa Escreve (as nove colunas agora sobem até a
  casca), O Que a Casa Confirma, A Ponte de Frases (as correntes das lanternas sobem até a casca), A Lei Pequena e o Tribunal.
- A abóbada fica toda ACIMA da altura `h` da sala: o dado continua batendo num teto invisível em `h` (testado: no Tribunal, arremessado
  para cima, ele chega a 3,78 m, como antes). As mísulas ficam acima de `h` − 0,6.
- JANELAS: duas frestas altas em arco no Confirma, na parede que dá para fora (com o vão na espessura da parede, grade, o céu, o feixe e a
  poeira), nos dois únicos trechos vazios da parede; e um ÓCULO redondo em cima da porta do Tribunal: na última sala do capítulo, a luz de
  fora entra por onde se sai. O feixe cai no meio do salão, longe da placa da porta e dos braseiros.
- Como se escolhe o lugar: a planta diz que paredes dão para fora e que salas estão na superfície (as do subsolo não ganham janela); o
  construtor AVISA no modo de desenvolvimento se um feixe cai a menos de 1,5 m de um braseiro ou da placa, e lista o que há pendurado em
  cada parede (`__paredes`). Dois lugares que eu tinha escolhido foram recusados por esse aviso e um terceiro porque o feixe passava na
  frente de uma lousa.
- O céu das salas abertas (o claustro) deixou de ser azul com nuvens: é NÉVOA, como no pátio da abertura, com véus boiando no alto das
  paredes (`mistBank`). A névoa também desce um pouco pelo alto do poço da Escadaria.

**6. O escuro, e a cor que anda com o capítulo**
- Dentro da Casa a luz ambiente caiu um quinto (`DARK_K`): os cantos e o alto das paredes afundam e as poças de luz das chamas se destacam.
  As lousas continuam legíveis de uma ponta à outra da sala (conferido no Tribunal e no Confirma).
- A cor: um banho leve (uns 7%) na imagem do mundo, que muda com a sala em que o jogador está (`uGrade`). O capítulo 1 é o do FOGO: começa
  FRIO (o Poço) e esquenta sala a sala até o âmbar do Tribunal. Cada capítulo terá o seu par de cores (`GRADE_A`, `GRADE_B`). Soma-se ao
  "estágio" da Casa, que já esquentava a luz com os marcos da história.

**7. Os rastros de quem passou** (`traces` em `dress.ts`; sem texto)
- Num canto perto da ENTRADA das salas de puzzle: as cinzas de uma fogueira velha entre três pedras, um ou dois tocos de vela derretidos, os
  riscos de contagem de quem esperou. O tipo sai do nome da sala e uma em cada cinco não tem nada (se todas tivessem, virava enfeite).
- Não entram se houver braseiro, coluna, caixa de colisão, chama ou escrita a menos de ~2 m (no Pano, o canto tem o braseirinho que ensina a
  sala: ficou sem). Em sala de frases que se acendem, nada de riscos na parede: perto de uma tocha eles ficam alaranjados e lembram frase acesa.

**O que ficou de fora, e por quê**
- Abóbada no Pano, no Escuro e no Fogo que Corre (o teto tem frisos ou cal, que são do puzzle), na Sombra (a luz e a sombra são o puzzle)
  e na Memória (o construtor da sala mexe nas paredes).
- Janelas nas paredes do Tribunal (cheias: frases, a lei, o altar), na Casa Escreve (as tochas da parede são uma constelação) e no Fogo que
  Corre (um feixe comprido atravessaria a sala na altura da cal do teto).
- Névoa no fundo do fosso da Ponte de Madeira (taparia as canaletas) e no pátio da Cisterna (tem teto: o que há ali é o furo).
- Fumaça nas tochas de puzzle (as que o jogador acende e se apagam).

**Custo**: de 5 a 35 desenhos a mais por sala (o Confirma, com janelas e abóbada, é o que mais subiu: 361 → ~390); triângulos quase iguais.

**Testado**: tsc, build, os 21 verificadores; no navegador de teste, PC (1280 × 720) e celular (844 × 390): os seis furos e as frestas, a
pancada e o arremesso de Fogo quadro a quadro, o pó do teto, o rato correndo, a fumaça, o ar quente, a gota, todas as salas com abóbada, os
cantos com rastros; no Tribunal, acender o braseiro certo (conta o passo), um errado (a Casa pune como antes) e o arremesso para cima; a
tela inicial e a abertura. Sem erros no console. **Não testado**: o capítulo jogado do começo ao fim, um celular de verdade, e o morcego
visto em jogo (ele voa; nas fotos de teste a câmera ficou embaixo de um patamar).

## 101. As anotações do jogador junto dos símbolos (cenógrafo, pedido do Pedro)

"Depois que o jogador escreve o que acha que um glifo significa, quando esse glifo aparecer (parede, conversa, textos), deveria aparecer?
Não tem outra forma? De qualquer forma o ideal é ter a opção de ativar ou não." A resposta foi uma combinação de três formas, aprovada pelo
Pedro. O que o jogador escreve sobre um glifo (`diary.notes`) só aparecia dentro do caderno; agora aparece em três lugares, e **sempre nas
palavras dele**: o jogo continua sem traduzir e sem corrigir, e sem anotação nada aparece (`src/story/reading.ts`).

**A anotação curta**: a ÚLTIMA linha que ele escreveu sobre o glifo (as respostas às perguntas do dado entram numa linha nova embaixo, e a
última é o que ele acha agora), cortada no que cabe (`shortNote`).

**1. A CÓPIA (sempre ligada).** Abrir o caderno (J ou o botão) olhando uma escrita da parede, ou até 20 s depois de uma conversa ou de um
balão do dado, abre numa página nova do caderno, **Cópia**, logo depois da contracapa: a frase copiada a lápis, símbolo por símbolo, com a
anotação dele embaixo de cada um (ou uma linha pontilhada, se não anotou). Tocar num símbolo da cópia abre na página da direita o mesmo
quadro de anotar da parte Símbolos: dá para anotar ali mesmo, com a frase toda na frente. É o gesto natural de quem decifra: copiar a frase
e trabalhar nela. A cópia fica no caderno até a próxima (uma só, a última), aparece no índice como «Cópia» e não abre durante o tutorial do
caderno, nem quando o caderno abre sozinho numa folha nova dela (`diary.copy`, `book/pages.ts: renderCopy`, `book/book3d.ts`).

**2. APONTAR (sempre ligada).** A mira parada (0,3 s) sobre uma palavra talhada na parede, a até 5 m, mostra embaixo da mira uma etiqueta
de papel só com a anotação DAQUELA palavra (`aimNoteStore`, `ui/NoteTags.tsx: AimNote`). Numa conversa, no celular, tocar num símbolo mostra
a anotação dele por 2,6 s (o segundo toque segue a conversa, como antes); no PC, com o mouse preso no jogo, mexer o mouse anda por cima dos
símbolos (um sublinhado de ouro marca qual) e mostra a dele (`ui/DialogueBox.tsx`). Uma palavra por vez: ajuda a lembrar, não lê a frase
pelo jogador.

**3. EMBAIXO DOS SÍMBOLOS (opção, DESLIGADA por padrão).** Configurações → Acessibilidade → «Minhas anotações embaixo dos símbolos». Ligada,
toda conversa e todo balão do dado mostram a anotação dele embaixo de cada símbolo, e olhar parado (0,8 s) uma escrita da parede sobe uma tira
de papel no pé da tela com a frase e as anotações (`lookingStore`, `ReadingStrip`). É para quem quer jogar mais leve, ou tem dificuldade de
memória: a dedução continua dele, porque as palavras são as que ele escreveu.

**O que nunca mostra anotação**: as perguntas do dado («VOCÊ SABER ?» e os pedidos «BRASEIRO ONDE ?»: testam o que ele acha, mostrar a
anotação as anularia; um balão com o glifo da pergunta não mostra anotação nem vai para a cópia), as anotações DELA (a sépia fica só no
caderno) e as palavras que ele nunca anotou. A letra é sempre a dele, grafite em papel: nunca o dourado (a verdade da Casa) nem a sépia (a letra
dela).

**Conferido pelo enigmista** (todo puzzle passa por ele). Nenhuma sala muda de nível na régua (§17): as três formas tiram custo de leitura e de
memória visual, não camadas de regra nem de dedução, e só ajudam quem anotou certo. Ele achou, e foi corrigido antes de ir para o jogo:
- **O Pano entregava a solução**: a cópia e a tira liam a escrita da pedra com a palavra que o pano cobre (a tira mostrava TRÊS onde o pano
  diz UM). Agora a escrita só vale com todas as palavras à vista; com o pano no lugar, ele lê o pano (a escrita bordada). O mesmo valia para o
  "avistado": a palavra coberta só entra no diário quando o pano queima (`scene.ts`: `seenWords` e a leitura das inscrições).
- **A etiqueta atravessava paredes**: na Lousa, mirar a coluna mostrava «cinco» e denunciava o segredo S1 escondido atrás dela. Agora a mira
  e o olhar testam o que TAPA a vista (paredes, colunas, panos; não chamas, poeira, feixes nem decalques): só vale a palavra que é o primeiro
  acerto, e a escrita lida tem de estar à vista.
- **A lacuna sumia**: «ACENDER ▢ BRASEIRO» virava «ACENDER BRASEIRO». Agora a lacuna aparece como um quadrado VAZIO na cópia e na tira, nunca
  preenchido com o que estiver aceso (a Lousa, o «DIZER IGUAL ▢» do Fio, as lousas da Sala de Aula).
- **O mural de encaixe** (Biblioteca) mostrava o glifo antigo depois de uma troca: a escrita do bloco passa a ser a nova a cada troca.
- **O giz é a pista**: a cópia de uma frase a giz da Galeria diz «a giz, Sala 15», e a tira diz «a giz» (as frases a giz são boatos).
- **Editar a anotação juntava as linhas**: a resposta à pergunta do dado entra numa linha nova, e qualquer tecla depois disso juntava tudo,
  fazendo a anotação curta mostrar a hipótese mais VELHA. Agora as linhas ficam.
- (O retângulo laranja que aparecia sobre a coluna da Lousa no teste dele é o fantasma do POSICIONAR, onde o dado vai parar; não é vazamento.)

**Fora de propósito, para sempre** (o enigmista conferiu): a **cal** (só aparece no escuro; O Escuro ensina a anotar o que some rápido, e uma
cópia faria a anotação pelo jogador; a cal não é inscrição e não entra em nenhuma das formas), os **desenhos de fogo e luz** (lousas de
lampiões, a casa lisa, a lousa da Casa Escreve, a moldura da Sombra, as lousas do Escuro, as grades do Fio e do Fogo que Corre, as
constelações: não são escrita, e uma etiqueta viraria o oráculo "isto é um número"), a **página do C-Bib** (é um desenho; se virasse
inscrição, a cópia daria o lado certo da página) e **uma cópia só**, a última (um histórico de cópias apagaria a "informação espalhada" da
Lei Pequena, da Memória e do Tribunal).

**A resposta da pergunta do dado aparece igual, certa ou errada** (decisão do Pedro): quando ele erra a pergunta do dado, a escolha também
entra no caderno (numa linha nova) e é ela a anotação curta mostrada junto do símbolo, como qualquer outra. "O jogador percebe na hora que o
dado reagiu; o jogador consciente vai entrar no caderno, anotar as outras palavras que tinham lá e ver como encaixa." O jogo não filtra o que
ele escreveu (nem o que escolheu) por certo ou errado: a anotação é dele, e corrigir é trabalho dele.

**Em aberto (opcional)**: na Sombra e no Escuro cada palavra é uma inscrição separada, então a cópia pega uma palavra só (não engana, só fica
incompleta).

**Detalhe de acabamento**: a fonte do caderno não tinha as reticências e trocava «…» por «?» (o «o que eu acho…» da parte Símbolos saía
«o que eu acho?»); agora são três pingos numa célula só (`book/font.ts`).

## 102. O teste de desempenho (cenógrafo, pedido do Pedro)

Antes de decidir se o jogo vira app de celular e de Steam como está (embalado com Capacitor e Electron) ou se é convertido para outra engine,
o Pedro quis saber como ele roda em celulares antigos e PCs fracos. Daqui não dá para medir aparelhos de verdade (não há aparelho ligado, e o
navegador da nuvem desenha o 3D sem placa de vídeo), então o próprio jogo ganhou um **teste de desempenho**, aberto por um link:

**O endereço do jogo com `?bench=1`** (por exemplo `…/dungeon-depths/sentenca/?bench=1`). Qualquer pessoa abre no aparelho que quer medir, sem
instalar nada (`src/ui/Bench.tsx`).

- **O passeio**: uma tela explica e pede Começar (no celular, com o aparelho deitado; tenta tela cheia). O jogo passa sozinho por cinco salas
  pesadas (Vestíbulo, Galeria, Biblioteca, Claustro do Vento, Tribunal) em quatro níveis, como alguém escolheria em Configurações → Imagem:
  **Alta** (qualidade alta, sombras altas), **Média** (média, médias), **Baixa** (baixa, baixas) e **Mínima** (baixa, sem sombras, pixel
  grosso). Em cada sala a câmera fica uns passos para dentro da entrada e gira uma volta inteira devagar (`scene.benchView`); o primeiro 1,2 s
  não conta (trocar de sala e de qualidade monta sombras e materiais e engasga uma vez), e depois mede 5 s. Uns 2 minutos e meio no total. O
  som fica ligado (ele também pesa).
- **O que mede**: o intervalo entre um quadro e o seguinte (`requestAnimationFrame`, o mesmo ritmo do desenho do jogo). Por sala: quadros por
  segundo, o quadro mais lento dos 95% mais rápidos, a fração de **engasgos** (quadros acima de 34 ms, abaixo de 30 por segundo) e o pior
  quadro. Se a página some no meio (trocou de aplicativo, a tela apagou), aquela sala é medida de novo.
- **A nota**: por sala, **Fluido** (50 ou mais por segundo e até 3% de engasgos), **Bom** (40 ou mais, até 8%), **Jogável** (28 ou mais) ou
  **Pesado**; a nota do nível é a da PIOR sala, porque é lá que o jogador sente. **Recomendado**: o nível mais alto que fica Bom ou Fluido;
  se nenhum, o mais alto Jogável.
- **O relatório**: o aparelho (modelo e sistema quando o navegador conta, navegador, placa de vídeo, núcleos, memória, tela), quanto o jogo
  levou para abrir, a tabela dos quatro níveis e a recomendação. Botões: **Copiar o resultado** (um texto com tudo, sala por sala, para colar
  na conversa), **Usar a recomendada aqui** (grava só a qualidade, as sombras e o pixel daquele aparelho), Repetir e Ir para o jogo.
- **Nada é gravado**: nem o espaço de jogo, nem o caderno, nem as perguntas do dado, nem os desenhos do dado, nem as configurações (o teste
  troca a qualidade só na memória); o jogo começa do zero na memória, igual em todo aparelho. O dado não fala nem pergunta, nenhuma cena toma
  a câmera, e uma camada invisível segura os toques. Conferido: o armazenamento do navegador fica idêntico antes e depois.
- **O que o número não diz**: o aparelho esquenta ao longo do teste (a Alta é medida primeiro, com ele frio); celulares com tela de 90 ou 120 Hz
  passam de 60; no modo de economia de bateria muitos celulares travam em 30. O navegador do celular é praticamente o mesmo motor que o app
  embalado usaria, então o resultado vale para o app; o Steam Deck e o iPhone se testam neles mesmos.
- `?bench=rapido`: o mesmo passeio em tempos curtos, só para conferir que o teste funciona (os números não valem).

## 103. Mandar o jogo para alguém: o cartão do link e o QR code (pedido do Pedro)

Pedido: "mandar o link do jogo pra pessoa… ela só clicar e já abrir de uma vez".

- O jogo já é um site comum (GitHub Pages): https://peterpedrons-maker.github.io/dungeon-depths/sentenca/ abre direto no navegador, sem conta no
  GitHub, sem instalar nada, no PC ou no celular. O site se atualiza sozinho a cada envio da branch de trabalho (`deploy.yml`).
- **O cartão do link** (`index.html`, Open Graph): colado no WhatsApp, Telegram, Discord ou numa rede, o link vira um cartão com a imagem da
  tela inicial (o dado caído no poço embaixo do nome; `public/og.jpg`, 1200 × 630, 81 KB, tirada do próprio jogo), o título «Sentença» e uma
  frase; a pessoa toca no cartão e o jogo abre. O cartão só tem um texto: fica em português (o jogo pergunta o idioma ao abrir). Os aplicativos
  guardam o cartão de um link por um tempo: o primeiro envio depois da mudança pode ainda vir sem imagem.
- **O QR code** (feito aqui, sem site de terceiros; conferido lendo de volta): apontar a câmera e tocar abre o jogo, sem ver endereço nenhum.
- Esconder o endereço de vez pede o Pedro decidir: um encurtador (bit.ly e parecidos, conta dele) ou um domínio próprio (pago; com ele, o
  endereço do site inteiro muda e os caminhos `/dungeon-depths/...` do build precisam mudar junto). Depois da 1ª visita, "Adicionar à tela
  inicial" instala o jogo como app (PWA): abre em tela cheia, sem a barra de endereço.

## 104. O engasgo ao entrar numa sala (cenógrafo, pedido do Pedro)

"Às vezes, quando o jogador entra na sala, grande ou pequena, o jogo dá uma pequena engasgada. Ajudaria pôr portas com um carregamento
pequeno?" Medido quadro a quadro (o motor marca, no modo de desenvolvimento, quanto cada parte custa: `__probe`), o engasgo NÃO era falta de
carregar: o capítulo inteiro já é montado ao abrir o jogo. Eram duas coisas, e as duas foram corrigidas sem portas de carregamento (que
quebrariam o mundo sem cortes, §73, e só esconderiam o engasgo atrás de uma pausa):

1. **O salvamento automático tirava a foto da miniatura na entrada de toda sala.** Copiar a imagem para a miniatura obriga a placa de vídeo
   a parar e entregar o quadro (o navegador avisava: "GPU stall due to ReadPixels"); custava de 5 a 10 quadros de uma vez, em TODA entrada.
   Agora o salvamento automático (entrar numa sala, resolver um puzzle, fechar o caderno) grava na hora SEM foto nova, e a foto espera um
   momento PARADO (o jogador sem andar nem virar por 0,6 s; no máximo 30 s), quando um quadro a mais não se vê. Pausar e voltar à tela
   inicial tiram a foto na hora, como antes (a imagem já está parada). Saindo da página, o salvamento guarda a última foto.
2. **Na primeira vez que uma sala aparecia, a placa de vídeo montava os materiais dela e recebia as texturas.** Na Lousa ~0,3 s, na Biblioteca
   quase 1 s (medido no navegador da nuvem, sem placa de vídeo; num aparelho de verdade é menos, mas montar materiais é justamente o que
   celular faz devagar). Agora, assim que os modelos chegam, os **materiais de todas as salas** são montados de uma vez (`compileAsync`, em
   paralelo quando o navegador deixa), já para a imagem do pós-processo onde a sala é desenhada (montados para a tela, a placa de vídeo os
   refazia todos); a tela de carregamento espera isso. As **texturas** (~100 MB no capítulo 1; elas nunca saíam da placa depois de usadas,
   então o pico de memória é o mesmo de quem jogava o capítulo todo) sobem aos poucos, das salas perto do jogador para as longe: ~12 ms
   por quadro na tela de carregamento, ~6 na inicial, ~2 durante o jogo.

**O resultado** (o pior quadro da primeira visita, no navegador da nuvem; um quadro normal ali leva 10 a 25 ms): Lousa 338 → 56 ms, Fio de
Fogo 1656 → 47, Biblioteca 892 → 111, e a foto da miniatura sumiu da entrada das salas. **O que sobra**: a primeira sombra de algumas salas
(a Galeria, ~200 ms ali, monta o mapa de sombra da fresta de lua e um material de sombra; os Nichos montam alguns materiais de sombra pequenos):
desenhar sombra usa materiais próprios que a montagem antecipada não alcança. Num aparelho de verdade deve ser bem menor; dá para atacar
depois, se o teste de desempenho ou o Pedro ainda sentirem.

Ganchos de teste (só no modo de desenvolvimento): `__probe` (o custo de cada parte de cada quadro), `__mdd.progs()` (os materiais montados e
se a preparação terminou), `__mdd.texMem()` (a memória de vídeo das texturas, sala por sala), `__mdd.thumbState()`. O teste de desempenho
(§102) espera a preparação terminar antes de liberar o Começar.

## 105. A tela de carregamento logo que o jogo abre (pedido do Pedro)

Pedido: "quando eu entrei no jogo pela primeira vez, apareceu a janela de escolher o idioma, mas como ainda estava carregando, ela estava sem
nenhuma informação, aí depois de 2 segundos apareceu… colocar um loading… só no começo… o mesmo tipo de load… a mesma tela".

- **A causa:** a escolha do idioma subia antes de a fonte do jogo chegar (o navegador esconde o texto enquanto a fonte vem).
- **Agora**, ao abrir o jogo (quando a tela inicial vai aparecer), a 1ª coisa é a MESMA tela de carregamento do Novo jogo (§80, §82, §83): a
  parede no escuro com os desenhos a giz, a frase «EU DAR DADO · VOCÊ LER» que a luz dourada enche e o dado 2D no canto. Ela espera o jogo
  inteiro: a fonte, os modelos, as gravações de som, os primeiros quadros e a placa de vídeo com os materiais de todas as salas (§104); no
  máximo 15 s, para nunca prender ninguém. Por baixo, a tela inicial já se prepara no preto.
- No fim ela segue **sozinha** (sem o «Toque para começar»: o 1º toque vem logo depois, no idioma ou na tela inicial): o dado sai pulando
  como no Novo jogo, a parede escurece e vêm, na ordem de sempre, a escolha do idioma (só na 1ª vez, já com o texto), a abertura da editora e
  a tela inicial.
- Como tudo já chegou, a tela de carregamento do Novo jogo / Continuar fica curta: a luz corre a frase de novo (~1,4 s) e pede o clique.
- Motor: `opts.boot` + `onBooted` e `bootGo()` em `scene.ts` (o modo continua `title`; por cima, o fundo da tela de carregamento, `uBack`);
  `LoadingScreen auto` em `App.tsx`; `loadArt.reset()` para a 2ª tela. `?boot=0` pula (testes).

## 106. Desempenho: menos trabalho por quadro (cenógrafo, pedido do Pedro)

O Pedro rodou o teste de desempenho (§102) num Galaxy S25: na Alta, média de 56 quadros por segundo, mas com quadros perdidos (em algumas
salas mais de 5% dos quadros em 33 ms em vez de 17, e picos de 117 a 183 ms), sentidos como engasgo. Com uma placa de vídeo daquelas e uma
imagem de 416×192, o peso não é desenhar pixels: é o trabalho do processador a cada quadro (quantas ordens de desenho, quantas sombras
refeitas, quantas contas). Medido sala por sala (`__probe`, contagem de ordens de desenho, perfil de processador), o que mudou:

1. **A sala vizinha só é desenhada quando dá para vê-la.** O motor desenha a sala do jogador e as duas vizinhas; atrás das paredes a vizinha
   não aparece, mas cada peça dela custava uma ordem de desenho (no Claustro, a vizinha tinha o dobro de peças do próprio Claustro). Agora
   cada par de salas tem uma CAIXA DE PASSAGEM (a porta de saída de uma, o corredor, a entrada da outra; `portals`); a vizinha só vai para o
   desenho se essa caixa está no campo de visão e mais perto que o fim da névoa (`cullNeighbors`). As salas vistas de um caminho especial (a
   Biblioteca, da passarela) ficam sempre. Conferido: a mesma vista com e sem o corte, com o tempo congelado, nas 24 salas e em 8 direções,
   dá a MESMA imagem (nenhuma peça some).
2. **A sombra da luz principal da sala** (a fresta, o furo do teto) era refeita TODO quadro, a sala inteira desenhada de novo para o mapa,
   mesmo com tudo parado (girar a câmera parado era justamente quando o quadro escapava). Agora: quando o jogador ou o dado se mexem (a cada
   2 quadros: a sombra dele acompanha a 30 por segundo), ao chegar na sala e, de garantia, a cada 6 quadros (o que se mexe na sala: pilares,
   pesos, portas). As sombras das chamas já eram assim.
3. **A posição das peças só das salas ativas.** O Three.js recalculava todo quadro a posição de ~8 mil objetos das 24 salas (1,6 ms por
   quadro num PC, o triplo num celular). Agora a cena calcula tudo uma vez ao montar o mundo e, depois, só a parte geral e as salas ativas
   (`updateWorld`). Conferido: as 5.574 peças das 24 salas, cada uma no lugar exato.
4. **O rosto do dado** redesenhava a face inteira do dado (a obsidiana, as runas) a cada piscar de olho e a reenviava à placa de vídeo. Agora
   a face de base fica guardada e só os traços do rosto são desenhados por cima; o olhar refaz a textura no máximo 15 vezes por segundo
   (o olho em pixel andando a 15 quadros por segundo não se nota).
5. **Os ícones da interface** (centenas de quadradinhos cada) não se remontam quando a interface se refaz (`PixelIcon` guardado).

**Medido no navegador da nuvem** (sem placa de vídeo; os números de verdade vêm do aparelho): ordens de desenho por quadro, Vestíbulo 335 →
106, Galeria 379 → 135, Biblioteca ~800 → ~80; o tempo de processador antes de desenhar, Lousa 8,1 → 4,9 ms, Claustro 6,0 → 2,6, Galeria
6,1 → 3,6, Tribunal 3,3 → 2,0; o de desenhar, Claustro 11,3 → 6,8, Tribunal 7,5 → 4,0. **O que sobra**: a Lousa ainda manda ~500 ordens de
desenho (as lousas de lampiões são muitas peças pequenas, cada uma acendendo sozinha); juntar peças paradas por material reduziria isso,
mas mexe em como o puzzle acende cada lampião, então fica para uma conversa com o Pedro e o enigmista.

Ganchos de teste (só em desenvolvimento): `__mdd.cull(false)` desliga o corte das vizinhas (para comparar) e `__mdd.drawn()` diz quais salas
ativas estão sendo desenhadas.

## 107. Quantas pessoas jogaram: as estatísticas (pedido do Pedro)

Pedido: "ver quantas pessoas jogaram meu jogo sem precisar criar um sistema de conta". O GitHub não mostra visitas ao site publicado (o
Insights → Traffic conta a página do código), então o jogo avisa um contador: o **GoatCounter** do Pedro, **https://sentenca.goatcounter.com**
(conta dele; grátis para projeto pessoal, sem cookies, nada pessoal guardado, sem aviso de consentimento).

- **O que conta** (`src/story/stats.ts`):
  - **abriu o jogo**: uma visita por aba, com de onde veio (WhatsApp, Discord...), país, celular ou PC (o Novo jogo recarrega a página e não
    conta de novo);
  - **`novo-jogo`** (a cena de acordar começou) e **`continuou`** (voltou a um jogo salvo);
  - **`sala-NN`**: a 1ª vez que o aparelho chega em cada sala. É o funil: mostra até onde as pessoas vão e em que sala param;
  - **`fim-capitulo-1`**;
  - **`idioma-pt`/`-en`/`-es`**: o idioma escolhido na 1ª tela.
- **Onde não conta:** o servidor de desenvolvimento, qualquer endereço que não seja o publicado (github.io), os testes automáticos e o trailer
  (`navigator.webdriver`). Offline também não (não há como avisar).
- **`?stats=0`** desliga as estatísticas NAQUELE aparelho para sempre (o Pedro abre uma vez assim no celular e no PC para não contar a si
  mesmo); `?stats=1` liga de novo.
- É um pedido de imagem por evento ao `/count` do GoatCounter (o mesmo que o script dele faz), sem carregar script de fora. O service worker não
  mexe em pedidos para outros sites, então nada fica preso em cache. Os nomes dos eventos só aparecem no painel: `stats.ts` fica fora do
  `verify_i18n`.
- Testado com o build de produção servindo o endereço publicado e o GoatCounter interceptado: abrir, idioma e jogo novo saem uma vez cada, com o
  tamanho da tela; com `?stats=0` nada sai. Este ambiente não alcança o goatcounter.com: a 1ª visita de verdade aparece no painel do Pedro.

## 108. Quem jogou e até onde: os jogadores no Supabase e a tela de administrador (pedido do Pedro)

Pedido: ver "como meus amigos jogaram, se eles chegaram lá mais longe, quanto tempo jogaram", sem conta para o jogador, sem ranking e sem
mandar um link diferente para cada um. O GoatCounter (§107) só conta visitas soltas; para saber de cada aparelho, o jogo grava numa tabela do
**Supabase do Pedro** (projeto `crmdmzgeeukzwyrvjpla`), e ele lê numa tela do próprio jogo.

- **A tabela** (`tools/supabase/jogadores.sql`, o Pedro colou no SQL Editor; no repositório o e-mail dele fica como `SEU_EMAIL_AQUI`, o
  repositório é público): uma linha por APARELHO, com a primeira e a última vez, o aparelho ("iPhone · Safari", "+ · app" quando instalado), o
  idioma, a sala mais adiante (número e nome), quantas salas pisou, o tempo jogado de verdade (fora de menus, pausa e telas de carregamento),
  as gemas, se terminou o capítulo, quantos jogos novos e quantas aberturas. Sem nome, sem e-mail: o aparelho ganha um número aleatório
  guardado nele (`mdd-jogador`). Reconhecer os amigos é pelo aparelho e pelo horário (decisão do Pedro: nada de link por pessoa nem de nome).
- **Quem pode o quê** (regras no banco, não no jogo): o jogo, com a chave PÚBLICA (`sb_publishable_…`, feita para ficar no código), só chama a
  função `registrar`, que grava a linha daquele aparelho, só deixa os números crescerem (a sala mais longe nunca desce; o tempo e os
  contadores somam) e limita tudo (lixo é ignorado). Ninguém lê nem apaga pela chave pública; ler, só o usuário com o e-mail do Pedro; o
  projeto não aceita cadastro novo. Testado num PostgreSQL local que imita o Supabase e depois no projeto de verdade: gravar dá 204; ler,
  apagar e se cadastrar sem login são recusados.
- **No jogo** (`src/story/players.ts`): ao abrir (uma vez por aba), no jogo novo, a cada sala NOVA para o aparelho, a cada minuto jogado (o
  tempo), ao terminar o capítulo e quando a página some (fechar, trocar de aba, bloquear o celular; `keepalive`). Mesmas regras das
  estatísticas: só no jogo publicado, nunca em testes automáticos; `?stats=0` desliga no aparelho. Para testar de verdade,
  `localStorage['mdd-stats-force'] = '1'` liga em qualquer lugar e marca o aparelho como "TESTE · …" (a tela de administrador esconde).
  Nenhum erro de rede atrapalha o jogo; offline, o pedido só não chega.
- **A tela de administrador**: `…/sentenca/?admin=1` (`src/ui/Admin.tsx`, `admin.css`), no lugar do jogo (o motor nem carrega). Login com o
  usuário do Pedro no Supabase (fica lembrado no aparelho dele até "Sair"). Mostra:
  - o resumo: aparelhos, quantos começaram a jogar, quantos terminaram, o tempo médio e o total, quem jogou nos últimos 7 dias;
  - **até onde chegaram**: uma barra por sala, 1 a 24 com o nome, quantos aparelhos chegaram nela ou além, e quantos pararam ali. Onde a
    barra cai, o pessoal travou: é o termômetro da dificuldade (§17);
  - a tabela dos aparelhos, do mais recente ao mais antigo.
  Ferramenta do Pedro, não do jogador: só em português (fora do `verify_i18n`, como o teste de desempenho). As linhas "TESTE" ficam escondidas.
- O plano grátis do Supabase pausa o projeto depois de uma semana sem ninguém usar; enquanto houver gente jogando, fica ativo (se pausar, é
  religar no painel). O ambiente das sessões de código ganhou o endereço do projeto na lista de sites liberados, para testar daqui.

## 109. A história completa (a bíblia) e a escada das formas (decidido pelo Pedro, 29/11)
Conversa de lore com o Pedro, proposta do `narrador` em duas versões e registro nos documentos; **nada de código mudou**.
- **`HISTORIA.md` virou a bíblia oficial.** A parte A é o que o jogador vê; da parte B em diante é material dos autores, que o jogo nunca diz. O
  essencial: a condenada ("a que veio antes") é o **Escrivão**, num **ciclo** (quem fecha a própria sentença com uma pergunta vira o Escrivão; o
  anterior vira eco; o Juiz foi o 1º, o Contador o 5º, ela a 6ª); os Escrivães antigos falsificavam o CONFIRMADO, ela recusou na sentença do
  jogador; a **nota** dela cai no cap. 5 (sala ~6 de 16) e completa o relato do caderno; o dado era o dela; a **acusação em sete linhas**, uma por
  capítulo, todas terminando em BOATO; **dois nomes por sala** (o apelido dela em sépia e o título dos autos a giz em cima da entrada); os
  capítulos 2 a 7 em fichas (18, 17, 17, 16, 15 e 3 salas; ~110 no total, 6 a 8 h).
- **Os finais:** Cumprir, Absolver e Repetir (a gramática) + o **final secreto «LANÇAR CASA»** (as 21 gemas e a palavra LANÇAR), que absorve o
  antigo epílogo das 21 gemas (a queda com a boca do poço vazia; o dado para com o UM para cima e o SEIS embaixo). Substitui o antigo 4º final de
  `PUZZLES_PROPOSTAS.md` §3d. Escrever a pergunta na parede: a mão dela segura o giz.
- **A escada das formas** (`DIRECAO_DE_ARTE.md` §10): quem fica na Casa perde a forma junto com a língua, e o que sobra vira escrita (ela: corpo
  humano e rosto já ido; ecos mudos: pontos de luz; o Contador: riscos de contagem; o Juiz: só as marcas). Tudo por código, menos ela.
- **Regra de todos os subagentes:** nenhuma pista da identidade do Escrivão antes da nota mais forte que a escada de dicas (`HISTORIA.md` parte E).
- O que pede código está listado no fim do `HISTORIA.md` ("Para quando formos ao código"); as palavras fora de lugar no léxico (PENA e outras), em
  `LINGUA.md`. Decidido depois (Pedro): os dois pedestais CHAVE do Museu ficam (um cheio, um vazio); na cena do giz do cap. 2 o cinto do Escrivão fica fora
  do quadro (a chave ali seria dica forte demais); e **toda palavra que a história usa tem um achado que a ensina** antes de ser lida (um papel, um
  mural, um objeto rotulado, sem mudar puzzle), com o capítulo dela no léxico passando a ser o do achado (tabela em `HISTORIA.md` K2: CASA e SALA no
  cap. 1, PENA e CRIME no 2, JULGAR no 2 ou 3, LANÇAR no 3).


## 110. O nome de quem fala, em cima da caixa (pedido do Pedro)
Na janela de conversa, o glifo dourado do nome (o Escrivão, o dado, um eco) ficava na mesma linha da fala, à esquerda: o jogador podia lê-lo
como mais um símbolo do que estava sendo dito. Agora a placa do nome é uma **aba em cima da caixa**, como nos RPGs (`src/ui/story.css`,
`.dlg.world .dlg-plate`), e fica parada lá enquanto ele fala; a do Escrivão continua com a borda dourada. Com o caderno aberto (a caixa sobe para
o alto da tela), ela desce um pouco para a aba caber.

## 111. O capítulo 1 na história nova (a bíblia aplicada, 29/11)
O que a bíblia (§109, `HISTORIA.md`) pede do capítulo 1, já no jogo:
- **A nota dela, como buraco.** A folha `nota` é a 1ª de `HER_PAGES` (`src/story/herpages.ts`): fica logo depois do relato, como uma folha
  arrancada, até o capítulo 5. O índice não a conta enquanto não for achada (0/18 no começo).
- **O Tribunal dos Boatos** é o nome na tela (a chave no código continua «O Tribunal dos Rumores»).
- **Léxico:** CASA e SALA passam a ser do capítulo 1; PENA, CRIME, JULGAR e LANÇAR mudaram de capítulo (os achados que as ensinam vêm com o 2 e o
  3, `HISTORIA.md` K2).
- **O achado de CASA e SALA** na Escadaria (`respiro4.ts`, `reliefAt`): dois relevos ao lado da porta dos seis pontos, cada um com a palavra
  talhada embaixo: uma sala com a porta (SALA) e as salas em três andares com escadas (CASA). Entra no `verify_vocabulario`.
- **A linha 1 da acusação** no altar do Tribunal (`tribunal.ts`): VOCÊ ACENDER CASA BOATO, a giz, no tampo do altar, aparece quando a pedra
  sobe. Sem pensamento e sem segundos a mais na cena.
- **Os títulos dos autos** (`src/story/autos.ts`, `scene.ts` "OS TÍTULOS DOS AUTOS"): uma palavra a giz no alto da entrada de cada sala de puzzle,
  pelo lado de dentro (no Poço, no teto, ao lado do furo); o tamanho se ajusta ao espaço entre o arco e o teto (raio para cima) e, sem espaço, a
  sala fica sem título (hoje, O Escuro). Os respiros não têm. Olhar o título manda a palavra ao caderno e marca a sala (`diary.markAutos`); no
  **mapa do caderno**, a sala marcada mostra o glifo em sépia no meio dela. Nada explica o que são.
- **O nome da sala na letra dela:** o cartão que aparece ao entrar numa sala agora é uma tira de papel em sépia (`.caption.hers`), a tinta do caderno.
- **A marca fresca da Galeria** é o 5º risco de um grupo de cinco (quatro velhos, cinzentos, e a diagonal nova, branca).
- **Revisão do enigmista** (nenhuma solução mudou; os 22 verificadores passam):
  - Os títulos e a linha do altar eram desenhados como as inscrições talhadas (sulco e cal que brilha), o que confundia duas regras do capítulo:
    talhado quer dizer "é da Casa" e moldura talhada quer dizer CONFIRMADO. Agora são **giz de verdade** (`chalk` em `makeInscription`): traço
    branco frio, tremido e falhado, sem sulco, sem cal e sem brilho.
  - O título da **Lousa** ficava atrás do braseiro do nicho alto e era anotado mesmo escondido, o que apontava a armadilha da sala. Ele foi para
    o lado do nicho (`AUTOS_SIDE`) e todo título só é anotado **à vista** (o mesmo raio com obstáculos das anotações).
  - O UM da Lei Pequena lido como "acenda o 1 primeiro" ainda deixa três ordens, entre elas a crescente: registrado no `verify_lei`.
  - FOGO, LUZ e CAIR passaram para "depois" em `HISTORIA.md` D3 (nenhum achado do cap. 1 os ensina).

## 112. A fala no papel e os botões do dado (pedido do Pedro)
- **Toda fala é a mesma tira de papel** (`src/ui/story.css`): antes o dado, o Escrivão e os ecos falavam numa tábua de pedra escura e só o
  pensamento do jogador era papel. Agora todos são a tira rasgada do caderno, com os glifos escritos em tinta (`DialogueBox.tsx`, `INK`). O papel
  é um `::before`, para o recorte rasgado não cortar a aba do nome, e a sombra é um `drop-shadow` na caixa inteira.
- **O nome de quem fala** (§110) virou uma **orelha do mesmo papel** saindo da borda de cima, com o glifo do nome em **vermelho** (a rubrica dos
  manuscritos: o nome em vermelho, a fala em preto). A plaquinha de pedra escura solta em cima da caixa saiu.
- **Os botões de toque do dado** (`src/index.css`, `.touchbtns`): antes cada um tinha uma borda de uma cor (cinza, dourada, azul) e um tamanho.
  Agora são todos a mesma plaquinha de pedra (a moldura de 9 pedaços das caixas), do mesmo tamanho, com o ícone em cima e o nome embaixo. O
  principal (arremessar, recolher, agir) leva a moldura dourada.
- **Ícones novos** de 24 px para GIRAR, POSICIONAR, ARREMESSAR e RECOLHER (`tools/build_icons.py`): todos mostram **o mesmo dadinho** (um cubo
  de traço, sem ponto) e o movimento da ação em volta: duas setas curvas rodando o dado; o dado baixando até a marca no chão; o dado no ar no fim
  de uma curva pontilhada; e o dado chegando na mão em concha. Os de 16 px continuam nos avisos.

## 113. VOCÊ ganha um achado; GIRAR só com a 2ª face (pedido do Pedro)
- **O achado de VOCÊ** (`rooms/biblioteca.ts`, Museu dos Nomes): a última peça do Museu não está num pedestal. É uma laje no chão com duas
  pegadas de pé descalço talhadas, de frente para o Átrio, e o nome VOCÊ talhado no chão na frente dela, com a moldura dos rótulos dos
  pedestais. A peça exposta é quem pisa ali. Na 1ª vez que o jogador pisa nas pegadas, o dado da mão diz VOCÊ num balão. Assim VOCÊ fica
  ensinado (e não só ouvido) antes da linha 1 da acusação no altar do Tribunal (`verify_vocabulario`).
- **O botão GIRAR** (celular) e a dica de trocar a face (PC e celular) só aparecem quando o dado tem mais de uma face liberada: no capítulo 1,
  que é só o Fogo, não há para onde girar. Chegam com o Peso, no altar do Tribunal (`App.tsx`, `oneFace`).

## 114. A roupa do Escrivão com vida, e a chave fora do cinto (cenógrafo, pedido do Pedro)
O Pedro gosta do Escrivão como ele é (o desenho da folha, facetado, "com cara de fazer parte do jogo"); o que quebrava a cena era o **movimento**:
a roupa inteira grudada nos ossos do corpo (a túnica e o casaco iam com o quadril como uma peça dura, o capuz não mexia, a manga era um tubo preso
ao braço, e a mão e a boca da manga entravam no casaco ao andar). O modelo continua o mesmo; ganhou peso no pano.
- **Ossos de pano** (`tools/escrivao_pano.py`, Blender, a partir de `tools/escrivao_base.glb`, que é o arquivo de antes): a malha é toda em
  triângulos soltos (o sombreado facetado), então as peças saem soldando os vértices iguais (51 peças: capuz, golas, capa, sobremangas, mangas,
  túnica, casaco, estola, cinto, nó, chave, luvas, dedos, sapatos). Ganham correntes de ossos: a **barra** (8 correntes de dois ossos em volta do
  corpo, do cinto ao joelho e do joelho à barra; a túnica, o casaco e a estola de baixo vão nelas, e não mais nas pernas, §81), a **ponta da
  estola** na frente e atrás (filha da corrente da barra), a **capa curta** (8 ossos dos ombros à barra dela; metade do peso antigo continua, ela
  ainda acompanha os braços), o **capuz** (dois ossos até a ponta; a moldura do rosto fica firme), as **mangas em sino** (do cotovelo à boca) e o
  pêndulo da **chave**. Cada corrente termina num osso "_fim" (sem peso) que diz onde a ponta fica em repouso. Arquivo: 510 KB (era 424).
- **A simulação** (`src/scene/scribeCloth.ts`, `ClothSim`, chamada pelo `scribeRig.ts` depois da animação e dos braços por código): cada osso de
  pano é uma mola com peso no mundo (a ponta tem inércia, volta para onde o corpo a leva, tem gravidade e atrito do ar; passos fixos de 1/60 s,
  até 4 por quadro; um salto de lugar recomeça do repouso). Por família: rigidez, atrito, gravidade e **`hang`**: o quanto a ponta **pende**
  (só segue para onde o corpo está virado, não a inclinação dele). Com isso, quando ele se debruça no poço o quadril inclina mas a túnica cai na
  vertical, em vez de inclinar inteira como uma tábua; andando, a barra fica para trás e balança a cada passo; parando, o pano ainda vai e
  assenta; a ponta do capuz dobra com a cabeça; com o braço erguido, a boca da manga cai.
- **Nada atravessa:** cápsulas presas aos ossos empurram o pano (coxas e canelas: a perna que vai à frente leva a barra; o tronco, pelo meio do
  manto, porque os ossos do Mixamo ficam na frente do corpo, e as coxas empurram a manga; os braços empurram a capa); a mureta do poço (`press`)
  achata a barra abaixo de 0,9 m. E, andando, os pulsos ficam a 35 cm do meio do corpo (eram 28: a mão e a manga entravam no casaco).
- **Lá fora venta:** o Escrivão da abertura (`topScribe`) tem brisa (`wind: 0.7`), e a roupa mexe mesmo com ele parado.
- **A manga encosta no corpo** (2ª rodada, pedido do Pedro: "o pano da mão atravessa o corpo"). Empurrar só a ponta da mola não bastava: a boca
  do sino é larga e a borda de dentro dela entrava no casaco. Agora, na placa de vídeo, depois do esqueleto, cada ponto da manga e da luva (o que
  vai com o antebraço, a mão e a mola da manga; o braço de cima pela metade) que cairia dentro do corpo é levado para a superfície dele: o tronco
  (da cintura ao peito, inclina com a coluna) e o sino da túnica (em pé, da cintura para baixo, abrindo como a túnica, porque ela pende na
  vertical). A manga se achata contra a roupa em vez de entrar nela. Quando a mão vai buscar o dado dentro do manto, o empurrão se desliga aos
  poucos (`scribeRig.ts`, `aPush` e `bodyPush`; as medidas em `BODY`, `scribeCloth.ts`).
- **O pano anda como uma peça só:** as 8 correntes da barra (em cada altura) e as 8 da capa se seguram às vizinhas (a distância entre as pontas
  volta para a de repouso, `RING_STIFF`), sem abrir fendas nem embolar; a barra ficou mais pesada (balança mais devagar e assenta sem tremer), a
  estola não voa mais de lado, e o chão segura a barra.
- **O mesmo Escrivão em todas as cenas** (pedido do Pedro): a Galeria dos Condenados, o escritório da Biblioteca e A Entrada (em reserva)
  usam agora o animado, com a roupa com peso; o de código só fica na vitrine (para comparar) e com `?escrivao=antigo`. Duas poses novas por
  código: **escrever** (`write`, o pulso direito vai a `writeAt` e risca curto, com pausas) e a mão esquerda pousada numa borda de qualquer
  altura (`ledgeY`). Na **Galeria** ele era sentado no banco; com este modelo, sentado, a túnica não dobra sobre o colo (de poucos pedaços,
  ela se desmancha em abas e mostra o escuro de dentro), então ele escreve **de pé, debruçado sobre o mesmo banco**, a mão esquerda na borda e a
  direita riscando a giz entre a vela e o rolo, dentro da luz fria da fresta; quando o jogador chega, ele se endireita e some, e fica a marca
  fresca no banco (onde sempre esteve). No **escritório da Biblioteca**, de costas, escreve no alto da estante.
- **A chave** (`HISTORIA.md`: não aparece antes do capítulo 4) saiu do cinto: é um objeto à parte no arquivo ("Chave", no pêndulo), escondido;
  `setKey(true)` a mostra quando for a hora. O Escrivão de código (`scribe.ts`, que hoje só aparece na vitrine e com `?escrivao=antigo`)
  também a esconde. (Na 1ª versão a argola em losango tinha ficado no corpo: a peça media 12 cm de largura e o filtro pedia menos; corrigido.)
- **Testes:** `preview-pano.html` (ferramenta, fora do build) anda, para, se debruça numa mureta e ergue o braço, filmado de lado e de frente;
  `?pano=0` desliga a roupa (para comparar), em qualquer página do jogo.
- **Refeito e não usado:** `tools/escrivao_novo.py` monta um Escrivão novo inteiro no Blender (dobras, capuz de duas bandas, luvas de cinco
  dedos); o Pedro preferiu o de antes, mais "do jogo". Fica como ferramenta.

## 115. O aviso de salvamento: o dado salvando (pedido do Pedro)
O jogo já salvava sozinho (ao entrar numa sala, ao resolver um puzzle, ao fechar o caderno, ao pausar e ao sair), mas o aviso era um quadradinho
girando por pouco mais de um segundo e quase ninguém via. O Pedro preferiu continuar com o salvamento automático (sem altares nem salvar pelo
menu) e melhorar o aviso:
- **O dado salvando** (`src/ui/SaveDie.tsx`): o mesmo dado 2D da tela de carregamento (§83), só a face da frente com o rosto neutro, dá dois
  pulinhos em cima de um sulco talhado, sempre QUADRADO (o esticar e achatar dos pulos o deixava com cara de retângulo; o Pedro pediu para
  tirar); a luz dourada corre pelo sulco da esquerda para a direita, como a frase da tela de carregamento; ele olha a ponta da luz e pisca no
  fim. Ao lado, «Salvando o jogo» em ouro, na fonte do jogo, piscando de leve (`SaveBadge`; pedido do Pedro). Fica no canto de cima à direita por ~2,4 s a cada salvamento (no celular, embaixo do botão da pausa; no PC de tela grande, em pixels
  dobrados). `SaveIndicator` em `Menus.tsx`.
- **O aviso no começo** (`src/ui/AutosaveNotice.tsx`), como nos outros jogos: ao abrir o jogo, uma vez por sessão, depois da abertura da editora
  e antes da tela inicial (esperando o jogo ficar pronto por trás; os 4,5 s contam só os quadros desenhados, para um engasgo do carregamento
  não comer o aviso), o escuro com o dado salvando grande e duas linhas: «Este jogo salva sozinho.» e «Quando este dado aparecer no canto
  da tela, o jogo está salvando. Não feche o jogo nessa hora.» (pt/en/es). ~4,5 s; depois de um instante, um toque ou tecla pula.
  `?aviso=0` pula, `?aviso=1` força.
- Fica para depois (conversado): pedir ao navegador para não apagar os dados, guardar/carregar o jogo em arquivo e salvar na nuvem.

## 116. A música do capítulo 2, «O Contrapeso» (pedido do Pedro; ligada, aprovada por ele)
`src/scene/music2.ts`: Ré menor, acordes de 20 s (Ré menor, Sol menor, Mi bemol maior, Lá maior), mais grave e mais lenta que a do capítulo 1.
O pizzicato grave é o pêndulo do contrapeso; o contrabaixo é o chão; coro e cordas o ar; o FAGOTE canta o tema que sobe e volta igual e a
TROMPA responde de longe; tímpano, sino tubular grave e harpa, raros. Três instrumentos novos do FluidR3_GM (fagote, trompa, pizzicato;
`tools/build_audio.py`). **Ligada** (o Pedro ouviu a faixa e aprovou): em toda sala com `Room.chapter === 2` a frase da música do jogo
vem de `phrase2` (uma volta de 80 s, ou duas, com a coda de ~14 s; a 1ª frase e as áreas livres, uma) e `audio.ts` agenda a lista 2 s à
frente, com as mesmas regras de frase e silêncio do §79 (o resolvido encerra a frase; nos respiros o silêncio é mais longo). Ao cruzar para
uma sala de OUTRO capítulo no meio da frase, ela sai em ~1,6 s e, depois de 10 a 16 s de silêncio, a próxima já é a do capítulo novo.
`?quarto=2` também troca a música (para ouvir em qualquer sala); `__mdd.audio().music` mostra `phraseCh` e `list2`.

## 117. Tela preta ao abrir o caderno no celular (bug do Pedro)
O caderno tem o seu próprio contexto gráfico, em resolução cheia, por cima do jogo; com os dois desenhando a toda velocidade, o celular ficava sem
memória de vídeo e o navegador derrubava um contexto: a tela ficava preta e o jogo voltava estragado. Agora:
- com o caderno TODO aberto (ele cobre a tela e o jogador está parado), o mundo atrás é redesenhado só a cada 4 quadros (o canvas do jogo guarda
  o último quadro);
- no celular o caderno desenha com no máximo 1,5 pixel de tela por pixel (antes 2): as páginas são pixel art ampliada e continuam nítidas;
- se um contexto cair mesmo assim (`webglcontextlost`, no do jogo ou no do caderno), o jogo salva e recarrega a página já dentro do mesmo jogo
  (como Continuar), em vez de seguir estragado. Fora do jogo, só recarrega.

## 118. A pergunta do dado que se perdia (bug do Pedro)
Cada pergunta do dado tem o seu lugar (o corredor de saída de uma sala, ou a chegada a uma área livre) e só sai num momento calmo (o dado na
mão, sem falar, o jogador parado no chão). Quem passava pelo corredor com o dado ainda comentando a porta, ou com o dado jogado longe, perdia a
pergunta para sempre. Agora uma pergunta perdida (a sala dela já ficou para trás) vem no próximo lugar calmo de pergunta (`quiz.due(..., passed)`).
O que o jogador anotou no caderno não interfere na pergunta. (`__mdd.quiz()` mostra, em desenvolvimento, qual condição de calma está faltando.)

## 119. A mesma pergunta duas vezes (conferência pedida pelo Pedro)
Quando uma pergunta do dado pode se repetir: **nunca**, se o jogador acertou. Se ele errou ou disse "não sei", ela volta só depois de ele
LER a palavra de novo numa inscrição que ainda não tinha lido (até 3 vezes no total); e se a pergunta foi interrompida antes da resposta (o
jogo recarregou, voltou à tela inicial ou reiniciou a sala com as opções na tela), ela conta como não feita e vem de novo. Havia um furo: a
palavra relida no fim do mesmo corredor (a porta da sala seguinte à vista, por exemplo) fazia o dado repetir a pergunta ali mesmo, 20 s
depois. Agora a pergunta guarda a sala onde foi feita (`room` no registro de `quiz.ts`) e a que volta nunca volta na mesma sala: só no
próximo lugar de pergunta. Testado no navegador (`__mdd.quizRead(palavra)` simula a releitura).

## 120. Capítulo 2, fase 1: o projeto para o Pedro aprovar
Antes de qualquer sala do capítulo 2 entrar no jogo, cada subagente deixou a sua parte em `docs/cap2/`:
- `puzzles.md` (enigmista): as 18 salas (níveis 2 a 10 pela régua do §17, dois respiros; as três primeiras só de Peso e todo puzzle depois delas com Peso e Fogo, decisão do Pedro de 29/11), a gramática do Peso (o dado pesa como um GRANDE, a Casa não pesa
  gente, só se julga com as peças travadas), segredos, gemas, constelações C7 e C8, os furos da face 4 e o que o motor precisa ganhar
  (`pesoFisica.ts`); cada puzzle provado num `tools/verify_c2_*.mjs` (16 verificadores);
- `textos.md` (narrador): folhas p19 a p27, a cena do giz, o Arquivo Alto, os achados CRIME/PENA/JULGAR e a linha 2 da acusação;
- `som.md` (sonoplasta): o quarto do capítulo, ferro e correntes ao longe, os sons de placa, peso, corrente, elevador e o passo molhado;
- `arte.md` (cenógrafo): a paleta verde e fria, o kit (`peso.ts`, `achados.ts`, o chão encharcado) e a sala de estilo `?vitrine=cap2`;
- a música, «O Contrapeso» (§116), já ligada.
As decisões abertas de cada um estão no fim do seu documento.

## 121. A Ponte de Frases com um julgamento só, e um erro que ensina (enigmista, pedido do Pedro)

O Pedro jogou a sala 14 e a achou "meio estranha". Ele quis mudá-la pouco, com o mesmo tipo de puzzle e as mesmas frases, e marcou duas coisas:
- **Julgar duas vezes.** A Casa pesava a ponte na última fileira e depois julgava de novo na frase da porta. Parecia repetido.
- **O erro não ensinava.** A Casa citava as confirmadas que a mentira nega, mas na prática isso não deixava claro o que estava errado.

A abertura (a ponte de quem veio antes) também confundiu: ele tentou acender as frases certas com elas já acesas e as apagou.

**A causa da leitura errada.** Na linguagem de todo jogo, *o que brilha depois do erro é o culpado*. A Casa fazia brilhar as confirmadas, que o jogador
mesmo tinha acendido e que estavam no caminho. Na abertura, as três confirmadas brilhavam quando a ponte caía, e a leitura natural era "foram estas".

**O que mudou** (`rooms/chapter1c.ts`, `tools/verify_ponte_frases.mjs`; as dez frases, as lajes, a solução e a sala são os mesmos):
- **Um julgamento só, num momento claro.** A Casa pesa a ponte quando o jogador pisa na última fileira, e só se a ponte estiver **inteira** (lajes
  erguidas ligando a borda da entrada até ele). O tremor de 0,7 s é igual com e sem mentira: o veredito vem no fim.
  - Sem mentira acesa, as travas assentam, a Casa **acende sozinha** a frase da porta («ACENDER VERDADE CONFIRMADO», a mesma legenda «A Casa leu · A
    porta acordou.») e a porta abre. A frase da porta deixou de ser alvo do dado: ela é o veredito.
  - O verificador prova que basta: entre os 256 conjuntos, só um é uma ponte inteira sem mentira, e é exatamente o das verdadeiras.
  - **A ponte inteira é necessária.** Sem ela, de pé na penúltima fileira, dava para apagar tudo atrás de si menos duas lajes e pisar na da frente. Seriam
    15 conjuntos errados aceitos, e o mais barato passaria 1 vez em 2 sem ler nada.
  - Uma ponte quebrada atrás do jogador não é pesada: nada acontece, e o jogador sabe por quê, porque foi ele que a quebrou.
- **O erro mostra a verdade negada de pé.** Quando a ponte cede, a Casa apaga tudo o que o jogador acendeu, **menos as confirmadas que a mentira nega**
  (as de `FPF_CITA`, a mesma tabela). A laje delas não desce e a frase continua acesa: elas ficam sozinhas no fosso vazio, como um pilar.
  - Quando a luz volta, a Casa as aponta (como antes) e a legenda diz «**A ponte cedeu** · Ficou de pé o que ela negava.» A legenda é nova, nos três
    idiomas, e o narrador revisa.
  - O que fica de pé é sempre uma confirmada, que o jogador já sabe verdadeira: o erro não diz nada sobre boato nenhum. Ele diz qual verdade a ponte
    negou, e é o subtítulo da sala acontecendo («O que é verdade aguenta»). Achar a mentira continua sendo uma cadeia de 1 ou 2 passos entre as frases
    acesas.
- **A alternativa descartada** foi mostrar ONDE: a laje da mentira cedendo primeiro. É oráculo. Acender tudo e atravessar entregaria as três mentiras
  numa queda só, sem ler nada (ou três quedas, se mostrasse uma por vez). O verificador registra a conta.
- **A abertura.** A ponte de quem veio antes **não aceita o fogo do jogador** enquanto está em pé (`api.holdLines`): a mira não realça as frases e o dado
  não as apaga. O único gesto que resta é atravessar. Ela cai na última fileira e ficam de pé as três confirmadas: a regra inteira, sem custo.
  - Daí em diante o jogador só acende boatos, que estão apagados. Não há mais como apagar sem querer o que queria acender.
  - Enquanto a Casa pesa, o fogo também não mexe na ponte.
- **O custo de quem não pensa** (verificador):
  - chutar rota: em média 2,5 quedas (pior caso 5);
  - pelo óbvio: 3,5 quedas;
  - acender tudo e ir apagando: ~31 quedas;
  - o testador ideal que não lê: 3 quedas no pior caso.

  A estratégia "testar de cima da ponte, um boato de cada vez" do §94 acabou: a ponte só aguenta inteira e sem mentira, o que já é a resposta. Quem
  deduz atravessa de primeira. A régua não mudou (**nível 6**): a dedução exigida é a mesma; o erro só ficou legível.
- **No motor** (`rooms/fire.ts`):
  - `lock.judge: 'room'`: acender e apagar à vontade, a sala julga e chama `api.accept()`. A frase da porta é construída, mas não é alvo do dado,
    nem mostra a brasa do soquete.
  - `api.holdLines(on)`: a Casa recusa o fogo nas frases.
  - O `judgeFail` da sala saiu (não há mais julgamento na porta). O modo `'door'` continua igual para O Boato Verdadeiro, na reserva.

### 121.2 · 2ª rodada: a Ponte de Frases vira um puzzle de COMPLETAR A FRASE (pedido do Pedro)

A 1ª rodada acima ficou no commit 74b2319. O Pedro jogou e disse três coisas:
- "do jeito que está parece que o jogador passa na tentativa e erro";
- "falta no jogo o puzzle de completar a frase", e a Ponte de Frases pode ser o lugar;
- "os glifos nas paredes estavam meio ruins de ler, pois a frase ficava mais adiante do que os pedestais".

**Por que se chutava.** As confirmadas eram lajes do caminho: verdade de graça, que a marca entrega. Com elas acesas, sobravam 4 combinações, e
cada queda deixava de pé a verdade negada, o que ajudava a eliminar no chute. Acender ou não acender é escolher entre 2, e a grade de 2 × 5 tinha
só 6 rotas.

**A sala nova** (`rooms/chapter1c.ts`, `tools/verify_ponte_frases.mjs`, solução em `PUZZLES.md`):
- **Cinco fileiras, uma frase por fileira, com uma lacuna.** A lacuna é a pedra polida emoldurada que o giz usará (`null` nas palavras da
  inscrição). Embaixo dela ficam **três glifos já vistos**, cada um uma frase acendível de um glifo só, com o seu soquete: o construtor cuida da mira,
  do toque, do soquete e da luz.
  - Acender um glifo o **escreve na lacuna**: o mesmo glifo, no tamanho da frase, acende lá, e a frase inteira acende junto.
  - As duas lajes da fileira sobem com qualquer glifo; uma mentira também ergue a sua laje.
  - Acender outro glifo da mesma fileira troca (o anterior se apaga); acender o aceso esvazia a lacuna.
- **As confirmadas saem do fosso.** Ficam com moldura no alto das paredes da entrada, em cima da borda, já acesas pela Casa: são os dados, não
  lajes. Ao lado da 1ª fica a demonstração, um boato aceso que diz o mesmo que ela com as palavras trocadas («TRÊS ANTES UM BOATO»).
- **As frases das fileiras são BOATOS.** O jogador as completa para ficarem verdadeiras: boato também pode ser verdade.
- **Um julgamento só, como na 1ª rodada.** A Casa pesa na última fileira com a ponte inteira. Com todas as frases verdadeiras, ela acende a porta;
  com qualquer uma mentindo, a ponte cede.
- **O erro ensina a regra, não a resposta.** Toda queda é igual: a legenda «Alguma frase mentia.» (revisão do narrador, nos três idiomas; antes «A ponte cedeu · Havia mentira na ponte.»; o
  narrador revisa), a luz correndo de novo pelas confirmadas e o dado olhando para elas. Ela não diz qual frase, nem quantas.
  - A tabela `FPF_CITA` e as confirmadas que ficavam de pé saíram.
- **A abertura** continua: a ponte de quem veio antes, completa e acesa, não aceita o fogo e cai na última fileira.
  - As escolhas dela têm uma fileira certa e quatro erradas, para que "fazer o contrário dela" não resolva.
- **O raciocínio.**
  1. Montar a ordem 3, 1, 4, 2 com as três confirmadas, que estão com ANTES/DEPOIS misturados.
  2. Completar cinco frases, três delas só por cadeia.
  3. A lacuna muda de lugar (o 1º número, a relação, o 2º número), e as opções erradas são da mesma família: IGUAL, o número que já está na frase, e
     ANTES onde copiar a confirmada engana.
  4. Uma opção que está nas confirmadas não basta: «QUATRO ▢ UM» pede DEPOIS, embora a confirmada diga «UM ANTES QUATRO».
- **O chute, medido.**
  - Antes: 6 rotas e 2,5 quedas em média; o testador ideal precisava de 3 no pior caso.
  - Agora: 3⁵ = 243 combinações, e cada queda elimina só a testada. O testador que não lê precisa de 120,5 quedas em média (241 no pior caso),
    a ~23 s cada.
  - Quem só descarta IGUAL e o número repetido precisa de 15,5 quedas.
  - Quem resolve as fileiras diretas e chuta as de cadeia precisa de 3,5: chutar uma dedução custa, mas não é só sorte (§91).
  - Quem deduz cai 0 vezes.
  - Nível 6, como antes: a dedução é a mesma família de ANTES/DEPOIS em cadeia, com uma forma nova de responder.
- **A leitura** (o ponto do Pedro: "a frase ficava mais adiante do que os pedestais").
  - Antes, a frase de cada laje começava no soquete e corria para a frente. Agora a frase e o trio de opções, com os soquetes, ficam **centrados na
    fileira**: o teste no navegador mede o desvio em 0 cm.
  - As fileiras alternam as paredes, então cada frase tem a parede só para si.
  - A frase está a 2,0 m, maior (0,38 m), nítida e a meia luz (`fire` 0,5 nas palavras fixas; a cal sozinha sumia nesta sala escura). As opções
    ficam a 1,35 m.
  - Lê-se de pé na fileira anterior, no meio da coluna do lado da frase, virando ~40° para a parede.
  - Ler a frase de frente, sem virar, pediria pedras de pé no caminho, viradas para a entrada (arte e motor); fica com o cenógrafo.
- **No motor:** nada novo além da 1ª rodada (`judge: 'room'`, `api.accept`, `api.holdLines`). A lacuna escrita são inscrições de um glifo escondidas
  em cima da lacuna, acesas por `p.fire` (a mesma luz das palavras talhadas, §55).
- **A série.** O Pedro quer esse tipo mais vezes, sempre com uma variação. A proposta, para ele aprovar, está em `docs/puzzles_completar.md`:
  - completar a marca (A Lei Pequena);
  - a lacuna que muda o sentido (A Memória);
  - completar com Peso (s5);
  - com o giz (s12 A Lacuna, já projetada);
  - duas lacunas presas uma à outra (s15);
  - a frase completada errada de propósito (s17).

### 121.3 · As estações de leitura (cenógrafo, a leitura que o Pedro pediu)

Depois da 2ª rodada, a frase e o trio de opções já ficavam centrados na fileira, mas as capturas ainda liam mal. Havia três causas:
- **O tijolo brigava com os glifos.** As juntas claras e escuras a cada 25 cm têm o mesmo tamanho e o mesmo contraste dos traços. A 4 m, de lado,
  os números de pontos (UM a QUATRO) se perdiam nas juntas.
- **O marfim apagado não tinha luz.** As opções apagadas são marfim **fosco** (§53, Lambert, sem emissão: é assim que elas não parecem acesas).
  Só que a luz da sala vinha dos lampiões do meio, a 5,6 m da parede, e nas paredes elas sumiam, sobretudo no celular.
- **O dado da mão** fica no terço direito da tela.

**O que mudou** (só `rooms/chapter1c.ts`: frases, opções, posições, alturas, soquetes, tamanhos e julgamento ficaram iguais):
- **A pedra de leitura.** Cada fileira tem uma laje lisa e escura embutida no tijolo, atrás da frase e das três opções.
  - O tamanho sai das próprias inscrições: a frase e o trio, com os soquetes, mais 14 cm de folga.
  - Ela é um plano a 1 cm da parede, atrás dos glifos (2,5 cm) e das molduras das opções (2,1 cm). Não é alvo nem colisão.
  - A textura é feita por código, a 32 px/m, num tom frio e escuro: sob a lanterna quente ela não vira marrom, e o marfim continua marfim. Tem
    manchas largas, a junta escura em volta, a sombra da capa no alto, a beirada de baixo pegando a luz, duas lascas e um fio de rachadura.
  - **Nada de marcas** nela: riscos de contagem são números neste puzzle.
  - A lacuna (pedra polida, cinza) se destaca como "o lugar vazio".
- **Uma moldura de arquitetura, não de cal.** Em cima vai uma capa de pedra lavrada com duas mísulas, saindo 12 cm (a laje parece estar "para
  dentro", à sombra dela). Embaixo, um peitoril de 6 cm, em que as mísulas dos soquetes assentam.
  - Não há fio de cal em volta da frase: a moldura talhada continua sendo só das confirmadas (§53), e as da entrada continuam no tijolo, na
    linguagem delas.
  - Capa e peitoril não têm colisão do dado, como as cornijas do kit: são rasos demais para o dado se apoiar, e assim ele não fica preso a 2,5 m.
- **A lanterna de leitura.** Um braço de ferro sai da parede a 3,42 m, com escora, e na ponta pende uma gaiola com chama baixa, a 1,62 m da
  parede e a 3,0 m de altura, no meio da fileira.
  - É a Casa deixando luz para quem lê.
  - A luz é curta (alcance 4,2 m, força 13) e menos alaranjada que o fogo (`0xffd8a8`), para o marfim apagado não parecer dourado. Não tem
    sombra.
  - Fica a 1,6 m ou mais de todo glifo e acima deles. O modo de desenvolvimento confere contra todas as inscrições da sala e avisa se não.
  - Ela entra em `kit.keepClear`, para nenhuma tocha de enfeite deslizar para perto.
  - Não está na linha de quem lê da fileira anterior: fica na fileira da frase, 1 m acima e uns 20° ao lado. Também não está no caminho dos
    arremessos, que passam bem abaixo, e não tem colisão.
- **O ritmo.** Da entrada e da porta, as cinco pedras escuras com as suas lanternas alternam as paredes, uma por fileira. Antes de ler, o
  jogador já vê que cada laje tem a sua frase.

**Testes:**
- No navegador, PC 1280×720 e celular 844×390, de pé na fileira anterior de cada fileira (a mira na frase e a mira na opção do meio), na
  abertura e depois da queda (lacunas vazias).
- A sala foi resolvida **só com arremessos**, de pé na fileira anterior: 5 de 5.
- O teste funcional do enigmista (abertura, queda, troca de glifo, erro, solução) passa.
- `verify_ponte_frases.mjs` e todos os `verify_*.mjs` passam, assim como `tsc` e o build.
- Custo: 5 luzes emprestadas a mais, sem sombra (o motor só as acende perto do jogador), 5 planos com textura própria e as caixas de ferro e
  pedra juntadas no `bake`.

**O que ficou para decisão:**
- **O dado da mão na parede direita.** Com a mira na frase, ele não tapa a frase em nenhuma fileira. Com a mira na opção do meio, nas fileiras
  da direita (1 e 3), ele cobre a 3ª opção, a do lado do jogador; mirando a própria opção, ela fica livre. Resolver isso é motor (o dado vivo,
  §23): por exemplo, o dado descer um palmo enquanto a mira fica parada numa escrita (a mesma condição que mostra a anotação).
- **Os números de um e dois pontos** (UM, DOIS) seguem pequenos de longe no celular: é o tamanho do glifo (`OPT_SIZE` 0,33), não a luz.
  Subir para ~0,38 mexe no leiaute do trio (molduras e soquetes de opções vizinhas se encostam com `OPT_STEP` 1,0) e fica com o enigmista.
- **Ler sem virar o pescoço** pediria inclinar a laje da escrita para o caminho. O construtor (`fire.ts`) só põe tabletes `lines` de frente
  para x (mira, soquete, caixas de colisão alinhadas aos eixos). Seria uma opção nova do construtor (`FireTablet.yaw`), para outra rodada.

### 121.4 · O conceito I, escolhido pelo Pedro: "a ponte que se acende"

O Pedro gostou do completar a frase (§121.2), mas disse que montar a ordem com ANTES/DEPOIS "o jogador já aprende lá na sala 8". Na 3ª rodada ele
leu três propostas e descartou "só a marca" (C) também, por ser a sala 8 de novo. Ele pediu mais lacunas por frase, presas umas às outras, e
conteúdo que se OLHA na sala. Escolheu o conceito I da 4ª rodada (os números e as alternativas estão na resposta do enigmista daquela rodada).

**A sala** (`rooms/chapter1c.ts`, `tools/verify_ponte_frases.mjs`, solução em `PUZZLES.md`):
- **As frases contam os braseiros acesos da sala.** «ACENDER n s BRASEIRO» é verdade se há exatamente n braseiros acesos do tamanho s; «ACENDER
  TODOS s BRASEIRO», se todos os do tamanho s estão acesos.
- **Uma ou duas lacunas por frase.**
  - A de número se completa com glifos acendíveis: UM a QUATRO e TODOS.
  - A de tamanho se completa com um **par de braseiros de verdade** numa bancada embaixo dela (GRANDE e PEQUENO, glifo talhado na coluna). **Acender
    um escreve a palavra e acende aquele braseiro.**
  - A frase muda o que ela conta, e a escolha de tamanho numa fileira muda o número que as outras precisam dizer.
- **Os dados que se olham.** Na borda da entrada, à esquerda do caminho, um GRANDE aceso da Casa. Na borda da porta, um GRANDE e um PEQUENO frios,
  que não acendem: o dado de Fogo neles levanta cinza e a Casa recusa.
- **Todo braseiro conta**, inclusive o do par que ficou apagado. Por isso TODOS nunca fecha: é a isca de observar.
- **Continua da 1ª e da 2ª rodada:**
  - um julgamento só, na última fileira com a ponte inteira;
  - a frase da porta acesa pela Casa;
  - a queda sempre igual («Alguma frase mentia.»).

  O que mudou: depois da queda, a Casa aponta os **braseiros dela** (o aceso cresce e os frios soltam cinza), e o dado da mão olha para o mais perto.
  Os braseiros dos pares se apagam em cascata com as lajes.
- **A abertura é a demonstração.** A ponte de quem veio antes chega completa, com os braseiros que as frases dela acenderam (cinco GRANDE acesos).
  - Ela contou só o GRANDE da Casa e escreveu «UM GRANDE» em três frases (e TODOS GRANDE, DOIS GRANDE). Cada GRANDE que escreveu acendeu mais um.
  - O erro dela é a armadilha da sala, mostrada antes de o jogador acender qualquer coisa.
  - Ela não vaza a solução: acerta 2 de 8 lacunas, e "fazer o contrário dela" não resolve (o verificador confere).

**O raciocínio novo** (a sala 8 não pede nada disto):
- frases que descrevem o mundo que elas mesmas mudam;
- raciocinar por casos sobre o estado final ("se x tamanhos forem GRANDE...");
- olhar a sala: aceso, frio, grande, pequeno.

Quem conta só os braseiros da Casa não acha resposta nenhuma (0 soluções). Antes de pisar, dá para conferir olhando.

**Os números:** 1.296 combinações e uma solução. Quem não lê precisa de ~647 quedas em média, e quem descarta TODOS, ~191. Antes: 243 combinações
(2ª rodada) e 6 rotas (1ª rodada). **Nível 7:** autorreferência simples com raciocínio por casos; a primeira impressão engana. Fica entre a Balança
(6) e a Sombra (7).

**A leitura** (pedidos do Pedro e do coordenador):
- **Posição:**
  - cada frase centrada na sua fileira, e cada grupo de opções centrado embaixo da SUA lacuna (a sala confere no modo de desenvolvimento, e o
    teste no navegador mediu);
  - a frase a 2,55 m (0,38 m), os glifos de número a 1,9 m (0,4 m, para o UM e o DOIS se lerem no celular), os pares numa bancada a 0,15 m;
  - a fileira 0 fica na parede direita, para o trio de números não passar da beira do fosso junto da tocha da entrada.
- **As estações de leitura do cenógrafo (§121.3) ficam:** a pedra abraça o conjunto de cada fileira (frase, trio, bancada) e desce até a bancada
  quando há par. A lanterna sobe para 3,35 m e sai para 1,8 m da parede, para seguir a 1,6 m ou mais da frase.
- **A luz dos pares.** A luz laranja do braseiro GRANDE aceso deixava o glifo apagado logo acima com cara de aceso (medido: a frase não estava
  acesa). Por isso:
  - `makeBrazier` ganhou `lightK` (padrão 1; os outros braseiros do jogo não mudam);
  - os pares usam 30% da luz e a chama a 80%.

**O que fica para o cenógrafo:**
- o dado da mão cobre o canto inferior direito da tela, e nas fileiras da parede direita isso pega o PEQUENO do par; só dá para resolver no motor
  (o dado descer quando a mira para numa escrita, como ele já propôs no §121.3);
- o contraste entre o glifo escolhido (o soquete com chama) e os apagados ainda é discreto;
- a frase da fileira 0 termina a ~0,2 m da tocha da entrada.

**Os textos:** nenhum novo. A legenda da queda é a mesma da 2ª rodada. As frases em glifo são novas (a lista está no `PUZZLES.md`), e o narrador
confere a ordem «ACENDER DOIS GRANDE BRASEIRO» (número, tamanho, coisa).

## 122. A passagem entre capítulos (pedido do Pedro; opção B do narrador, aprovada)

O Pedro pediu uma cena entre os capítulos. O narrador propôs duas opções (`docs/cap2/cena_entre_capitulos.md`) e o Pedro escolheu a **B,
«O que ficou aceso»**, sem o plano de fora (B.2). Todas as outras decisões da proposta (seção 10) ficam como o narrador recomendou:
- os títulos são as partes da acusação (O Ato, A Medida, As Testemunhas, O Nome, A Ordem, O Silêncio, O Veredito), com o número em glifo;
- o capítulo 1 não tem cartão no começo do jogo;
- a linha do cartão de fecho leva as anotações dele a lápis;
- «Acendi tudo o que encontrei.» sai da s1 e vem para a passagem;
- o Escrivão fica fora do 1→2;
- o dado fica calado e só reage com o corpo.

**O molde de toda passagem:** o gatilho, a Casa pende, o cartão de fecho, o que ficou, a descida, o cartão de abertura e a chegada.

**Etapa 1 (feita):** o fim da demonstração de hoje.
- **No gatilho** (`exitReached` da última sala):
  - a cena trava (`holds`, faixas de cinema, a mira some);
  - o dado volta para a mão (estava na placa da porta) e vira, sem legenda, para a face do Peso;
  - o capítulo fica marcado (`cap1`) e o jogo salva.
- **A Casa pende** (1,5 s):
  - o estrondo de sempre (`fanfare`) e o chão tremendo;
  - a imagem inclina ~3° (`passRoll`, que soma ao giro da câmera), segura meio segundo e volta;
  - o pó cai do teto à frente;
  - o dado recua, fecha os olhos e treme. Aos 7 s ele abre os olhos e olha para o jogador.
  - Com "reduzir movimento", a imagem não inclina nem treme.
- **O cartão de fecho** (9 s; `src/ui/ChapterCard.tsx`, dados em `src/story/chapters.ts`):
  - o escuro devagar (um fade, não o escuro da Casa);
  - o número do capítulo em glifo, em ouro, e o nome «O Ato» na fonte do jogo;
  - a linha 1, `voce acender casa boato`, a giz frio e falhado (filtro SVG de borda roída e falhas), escrita palavra por palavra, traço a traço,
    com o risco do giz;
  - embaixo de cada símbolo, a anotação dele, se houver;
  - o cartão não manda nada ao caderno;
  - «O Poço» entra 6 s depois do estrondo, como antes.
- **O fim, por enquanto:** sem o capítulo 2 no jogo, a passagem para no fim do cartão (`cardMs`) e a tela «Fim da demonstração» aparece por cima
  dele, embaixo (`.done.over-card`). No celular o cartão sobe e encolhe para não se encostar nela.
- **Pular:** a mesma plaquinha da abertura (§92), com «Segure para pular» (`SKIP_PASSAGE`, pt/en/es). Leva direto ao cartão com a tela de fim
  (`skipPassage`; `onIntroSkip(on, 'passage')`).
- **Testes:** `__mdd.passage()` dispara a passagem sem jogar o Tribunal; `__mdd.passageState()` dá o tempo, o fim e a inclinação.

**Etapa 2 (com a 1ª sala do capítulo 2):**
- o patamar na beira do poço de carga, com as correntes balançando como pêndulos;
- a descida pela escada de verdade, com a mão afundando no 1º degrau;
- no meio da escada, o olhar para cima, para o fogo das salas acesas, com o pensamento;
- a paleta mudando na dissolução pontilhada;
- a sombra dele descendo, o cartão de abertura «DOIS · A Medida» e a chegada à s1;
- o marco `passagem1` (uma vez só) e os cartões na parede no escuro (a arte da tela de carregamento).

O cenógrafo faz o poço de carga e o fundo das aberturas acesas, e o sonoplasta amarra as correntes e os passos molhados ao relógio da passagem.

### 120.1 As decisões do Pedro sobre o projeto (29/11)
- **18 salas**, sem contar os corredores.
- **A gramática do Peso como está.**
- **O clima verde e molhado** da sala de estilo, com pilares, vigas e ferro.
- **Os detalhes de todos os documentos como recomendado.**
- **A régua não recomeça do 1:**
  - a curva é 2, 3, 4, (R), 4, 5, 5, 6, 6, 6, (R), 7, 7, 8, 8, 9, 9, 10;
  - a s1 fica no 2 por ser a 1ª vez que o dado pesa;
  - a escala é a mesma do §17, por conjunto de ferramentas.
- **As três primeiras salas são só do Peso**, para ensinar o que dá para fazer com ele; todo puzzle depois delas mistura Peso e Fogo, com o Fogo
  dentro da dedução.
- **O que o enigmista mudou** (`docs/cap2/puzzles.md`):
  - s1, s2 e s3 ganharam uma 2ª parte que pede pensar;
  - a s7 virou «A Balança Acesa», com braseiros pendurados que caem nos pratos quando acesos;
  - a s10 é a torção dela, com a confirmada lisa que só o giz lê.
- **Verificadores:** saiu o `verify_c2_placa_julga.mjs` e entrou o `verify_c2_balanca_acesa.mjs`.

## 123. O capítulo 2 começa a entrar no jogo: o motor do Peso e A Placa (`?cap2=1`)

O Pedro aprovou o projeto (§120.1) e pediu para seguir com as salas. Enquanto o capítulo não tem salas bastantes, ele só entra com **`?cap2=1`**
(`CAP2` em `plan.ts`); sem isso, o jogo publicado continua terminando no capítulo 1 (com a passagem do §122).

- **O motor do Peso** (`src/scene/pesoFisica.ts`), as peças da gramática do capítulo (`docs/cap2/puzzles.md` §1.2):
  - **a placa** (`makePlate`): a laje desce 7 cm só com o dado de Peso parado nela; gente não afunda placa; o dado de outra face é «Leve demais».
    Segura o dado: ele não volta sozinho para a mão;
  - **a grade** (`makeGate`): barras de ferro presas a uma trave, que sobem para dentro da parede. Sobem devagar, com a corrente correndo, e
    descem mais depressa, batendo embaixo. Ao lado do arco fica o contrapeso, num nicho, descendo quando ela sobe; as barras recebem a mira.
  - **o postigo:** uma janelinha sem barras no peito de cada grade. É por ela que se POSICIONA o dado do outro lado.
    - A ficha da s1 pedia um vão em cima da grade, para arremessar por cima.
    - Só que o dado de Peso não voa por cima dela: com a física dele (velocidade 6,5, gravidade 30), o centro sobe no máximo a 2,19 m, e passar a
      trave pede 2,42 m. (Pelo chão ele vai longe: toca a uns 2,5 m do olho e ainda rola.)
    - E a mira do posicionar é reta, não passa por cima de uma grade de 2,2 m.
    - O postigo guarda a ideia (pôr o dado do outro lado de uma grade fechada) com a física que existe. O enigmista confere.
- **A Placa** (`rooms/c2placa.ts`, a s1; a solução em `PUZZLES.md`; **refeita pela régua em 07/12, §171**: o que segue é a 1ª versão):
  - **o corredor:** uma placa e uma grade;
  - **a sala:** G1 e G2, com as placas pE e pM. As correntes cruzam por cima do muro de G1, que não chega ao teto: pE levanta G2 e pM levanta G1;
  - **a frase:** «PLACA ABRIR PORTA CONFIRMADO» sobre o arco do corredor e o de G2, acendendo palavra por palavra com o efeito;
  - **resolvida:** a Casa deixa G2 e a grade do corredor abertas, e a volta fica livre.
- **No mundo:** a sala entra logo depois do Tribunal.
  - **O lugar:** enquanto a planta do capítulo 2 não existe, uma sala fora da planta segue reta a porta da anterior, com o mesmo giro e a um
    corredor de distância (`buildWorld`).
  - **O Tribunal:** com `?cap2=1`, ele deixa de ser a última sala; a porta dele dá no corredor e não mais na luz.
  - **A passagem do §122:** começa na entrada da 1ª sala do capítulo 2 (o marco `passagem1`). O cartão de fecho sai e o controle volta, sem a tela
    de fim, que agora fica no fim da última sala.
- **Ganchos de teste:** `__c2placa()` (placas, grades, resolvida); `__mdd.lookIn(i, yaw, pitch)` e `__mdd.where(i)` (gravações); o servidor sem
  recarga automática `vite.nohmr.config.ts` (porta 5312; fora do repositório), para as gravações não recarregarem no meio.

- **A conferência do enigmista** (`verify_c2_placa.mjs`, que lê as medidas do código): a lógica passou, mas a regra "a grade segura o dado"
  falhava em dois pontos do motor, e corrigi os dois:
  - **a mira passava entre as barras.** Agora há painéis de mira invisíveis no arco inteiro, menos no postigo (`userData.aimOnly`), subindo com
    a grade;
  - **o arremesso atravessava grade e muro.** A mão fica 0,6 m à frente do olho: colado numa grade, o dado nascia do outro lado. Agora ele sai do
    último ponto livre entre o olho e a mão (`throwDie`). Isso vale para o jogo inteiro; no espaço aberto, nada muda.
  - **A placa do corredor passa para depois da grade dele** (recomendação do enigmista, aplicada pelo cenógrafo): o corredor ensina o postigo, e a
    sala fica só com o cruzamento.

### 123.1 · O Poço de Carga: a descida do capítulo 1 para o 2 (cenógrafo)

Sala nova sem puzzle, `rooms/c2descida.ts`, entre o Tribunal e A Placa, só com `?cap2=1`. É o cenário da passagem do §122 (opção B,
`docs/cap2/cena_entre_capitulos.md` §3, §4 e §8).
- **O lugar:** o poço por onde a Casa descia a carga. Quadrado, 7,2 m por dentro; o patamar fica 6,4 m acima do fundo e o poço sobe mais 7 m.
  - Entra-se por cima, num **patamar** na beira. Dali uma **galeria** corre pela parede da direita e pela do fundo até a cabeça da escada.
  - A escada desce rente às paredes em **três lances** (esquerda, frente, direita), com dois patamares de canto. Cada lance tem os degraus e, do
    lado da parede, a **rampa de carga** lisa, com o ferro da borda e a parede riscada na altura do fardo.
  - O último lance desce de frente para a **porta de A Placa**, a 2 m dela; do último degrau se vê a grade do corredor de A Placa.
  - No fundo, uma **cisterna** com meio-fio e água parada. De um **arco** lá em cima pende uma roda de ferro; quatro correntes descem dela e do
    arco até a água.
- **A arquitetura muda descendo.** Abaixo da **cinta de pedra a 3,4 m**, é o capítulo 2: pedra molhada e escorrida, pilar quadrado, viga reta, a
  porta com verga. Acima, o capítulo 1: cantaria seca, a entrada em arco, a **mísula de arquinhos** sob as galerias, o arco da roda. O lance de
  cima mostra a troca numa peça só: ele assenta numa viga sobre dois pilares, e a alvenaria dele, por cima da viga, já é a do capítulo 1. Embaixo
  dele fica o vão da carga: o trenó quebrado, uma aduela do capítulo 1 partida no chão e uma corrente largada.
- **A luz:** a tocha do patamar é a única fonte quente, com sombra (a sombra de quem desce vai pela parede). Embaixo é frio: a luz do corredor
  de A Placa ficou verde-cinza, e a água brilha.
- **Lá no alto,** acima do patamar (a partir de uns 2,7 m), ficam **cerca de cinquenta aberturas** tortas nas quatro paredes: seteiras, frestas, bocas de canaleta,
  buracos de pedra caída. Atrás de cada uma treme o fogo das salas do capítulo 1. É uma malha só, com um sombreador; o escuro da Casa também as
  apaga. Nenhuma redonda, nenhuma fria, sem ritmo nem figura. Algumas quase apagadas, e só as maiores têm um brilho que sobe pela parede.
- **O guarda-corpo** da beira é de ferro sobre um meio-fio, como na sala de estilo: o vão do poço tem só 3,4 m, e uma mureta cheia escondia o fundo.
- **O pó solto:** grãos nas capas, nas bordas das galerias e nas impostas do arco, para o tremor ter o que derrubar.
- **A paleta:** a sala é do capítulo 1 em cima e do 2 embaixo. `chapter` é um getter que segue a altura dos pés: vira 2 ao chegar ao patamar de
  baixo e volta a 1 meio metro acima, com folga para não piscar. A cena pode forçar um dos dois. O "quarto" do som e a música seguem junto.
  **Atenção:** a passagem de hoje (`scene.ts`) dispara quando a sala vira capítulo 2, isto é, no patamar de baixo, e não no de cima. A cena
  nova precisa mudar o gatilho para a chegada ao patamar.
- **Andar de verdade:**
  - `groundY` escolhe entre os chãos sobrepostos (galeria, lance, fundo) pela altura dos pés;
  - `rects` com topo e pé: as muretas e os guarda-corpos não barram quem passa embaixo, e os lances maciços barram quem está no fundo;
  - `boxes`, `clampDie` e `dieFloor` para o dado (ele pode cair na cisterna e volta à mão como sempre);
  - um roteiro desceu a escada inteira com a tecla W, voltou ao patamar do meio, empurrou o guarda-corpo da beira sem cair e passou pela porta
    até A Placa.
- **No mundo:** fora da planta, a sala segue reta a porta do Tribunal, como A Placa (§123), e A Placa fica 6,4 m mais baixa. As duas passam por
  baixo de salas do capítulo 1 que não são vizinhas (a Galeria e a Sombra).
  - O `roomAt` agora prefere a sala atual e, depois dela, uma vizinha. Antes, a primeira sala da lista ganhava, e entrar no corredor da porta
    jogaria o jogador "dentro" da Galeria.
  - No mapa do caderno, A Placa encosta no Fio de Fogo (os dois no térreo): é provisório, até a planta do capítulo 2.
- **O gancho da cena** (`__c2descida()`, só em desenvolvimento), com pontos locais da sala (use `__mdd.placeIn`/`lookIn` com o índice dela):
  - `patamar`: onde ele para, no meio da galeria da direita, de frente para o poço e com a tocha atrás;
  - `caminho`: os pontos da descida;
  - `meio`: o patamar do meio (de canto), com `olhar` lá no alto;
  - `fim`: o pé da escada, de frente para a porta;
  - `correntes`: grupos pendurados pelo alto, pêndulos amortecidos (~7 s). Balança-se com `empurrar(vx, vz)` ou com um ângulo em `user`;
  - `roda`, `tocha` (a luz e a chama), `po` e `poMundo()` (para `puffs.fall`);
  - `aberturas` (a força do fogo lá em cima) e `capitulo(n)` (forçar a paleta).

### 123.2 · A arte de A Placa (cenógrafo, com a conferência do enigmista)

- **As correntes são o que se lê.** Cada uma sai de uma orelha na borda da placa, corre pelo chão até uma roda, sobe, passa pelas rodas do teto e
  desce ao contrapeso.
  - As duas da sala **sobem pela direita**: a de pE na parede, na frente de G1; a de pM na face do muro de G2, à vista pelo arco de G1.
  - Elas **cruzam em X na frente do muro de G1**, à vista da entrada, e a de pM passa por cima da de pE (3,84 m contra 3,5 m). Atrás do muro,
    o X lia como um V.
  - Elas **descem pela esquerda**, nos dois contrapesos. O contrapeso de G1 passou para a esquerda: a corrente que sobe à direita nunca parece
    presa a ele, e no celular o dado da mão não o cobre mais.
  - **A corrente corre inteira:** os elos (instâncias de um elo só) andam da placa para o contrapeso tanto quanto ele desce, e as rodas giram.
  - O ferro das correntes ficou um pouco mais claro, com um fio de brilho próprio; no teto escuro, a corrente sumia.
- **O corredor** (com a placa depois da grade, como o enigmista pediu): a corrente de pC sobe pela parede da direita atrás da grade e volta por
  cima do muro de GC, num **rebaixo sobre o nicho** do contrapeso (o muro desce a 2,98 m só ali; a frase continua no muro cheio). O contrapeso de
  GC ficou mais baixo (`makeGate` ganhou `cwY`): a orelha dele ficava no teto do corredor.
- **O postigo lê como passagem:** ombreiras de chapa mais grossas, o peitoril largo dos dois lados da grade, com a borda gasta e clara de tanto
  dado escorregar, e os cantos de baixo gastos. É só desenho: nada disso recebe a mira nem segura o dado. Os painéis de mira do enigmista ficam
  como estão.
- **Verga e pilar:** duas vigas de pedra correm a sala pelo teto, sobre pilares grossos encostados nas paredes. Por cima de G1 elas passam
  soltas; a da esquerda rachou no vão longo, levou um estribo e pinga numa poça. O corredor ganhou duas vergas atravessadas.
- **Luz:** uma tocha no muro de G1, à direita do arco, acende o cruzamento logo acima. As tochas da sala foram para onde acendem as placas e as
  subidas das correntes. Todas ficam a 1,6 m ou mais das frases.
- **Intocado:** as posições das placas e das grades (com a pC nova do enigmista), as alturas, o postigo, o alcance, a frase sobre os arcos, a
  lógica (`LINK`, `apply`) e o vão acima da trave de G1, por onde se vê a frase de G2 acender. O `verify_c2_placa.mjs` dá OK.

### 123.3 A passagem do capítulo 1 para o 2, inteira (§122, etapa 2)
Com `?cap2=1`, a passagem acontece no **Poço de Carga** (a sala com `Room.passage`, um `PassageRig`: o patamar, o caminho da descida, o meio,
o fim, as correntes, o pó e a paleta). O gatilho é a entrada na sala (uma vez só: o marco `passagem1`). As fases (`passageTick` em `scene.ts`):
1. **chega:** ele anda sozinho até a beira do patamar (`autoWalk`) e olha para baixo, para a cisterna com as correntes.
2. **pende:**
   - o estrondo, o chão treme e a imagem inclina ~3° e volta;
   - as correntes deitam juntas e voltam como pêndulos (`push`) e o pó cai das bordas;
   - o dado fecha os olhos e treme e, quando passa, olha para o jogador;
   - o cartão de fecho «UM · O Ato» com a linha 1 a giz, e «O Poço» entra.
3. **desce1:** o cartão sai e ele desce sozinho pelo caminho da escada. No 1º degrau, o dado afunda na mão (o Peso).
4. **olha:** no patamar do meio, o olhar sobe devagar até as aberturas acesas lá no alto, com um zoom leve, e vem o pensamento «Acendi tudo o que
   encontrei.» (pt/en/es). Ao virar para baixo, a paleta passa para a do capítulo 2 (`chapter(2)`).
5. **desce2:** o resto da escada, até o pé, de frente para a porta e a grade de A Placa.
6. **abre:** o cartão de abertura «DOIS · A Medida» (só o número e o nome, nunca a linha do capítulo novo). O controle volta; a paleta volta a
   seguir a altura; «O Contrapeso» vem depois de um silêncio.

**Pular** (segurando) leva direto ao pé da escada, na face do Peso, já no capítulo 2. Sem o capítulo 2 no jogo, continua a forma do §122 (o
cartão de fecho e a tela de fim no fim do corredor do Tribunal). O pensamento de entrada da s1 sai (decisão 15 do narrador e item 5 da passagem):
ele agora é o da escada. Testado no navegador, as seis fases do começo ao fim (~57 s de jogo).

## 124. Tudo o que se vê é sólido: as correntes com corpo e a conferência de colisão (cenógrafo, pedido do Pedro)

O Pedro viu o vídeo da passagem (§122, §123.1) e pediu: «as correntes precisam ter física e colisão própria, pois elas passaram por dentro das
paredes! Não apenas isso, todos objetos 3D do jogo precisam de física e colisão.»

### 124.1 · As correntes do Poço de Carga (`src/scene/chains.ts`, `rooms/c2descida.ts`)
- **Antes:** quatro pêndulos rígidos (um grupo girando no pivô). O tranco do tremor (1,4 e 0,5 rad/s) as deitava a ~1,3 rad: passavam por
  dentro das galerias, das muretas, da escada e da parede.
- **Agora, corrente de verdade:** cada uma é uma fileira de nós a cada ~25 cm, com distância fixa entre eles (Verlet, como o pano do Escrivão,
  mas sem esticar), presa no alto. Pesa, balança junto, volta ao prumo; o ar amortece um pouco, a água da cisterna muito.
- **Colisão:** os nós e três pontos de cada elo contra as caixas da sala (toda pedra posta com `st` agora também vira caixa, mais as do dado),
  contra as paredes, o teto, a roda (um disco de ferro) e o arco (o intradorso). Uma corrente não atravessa a outra (elo com elo, pelo ponto mais
  perto entre os dois segmentos). Ao bater, ela quica pouco e perde metade do raspão. Também não entra no jogador (um cilindro de 30 cm).
- **O passo encolhe** quando ela anda depressa (nenhum nó anda mais que meio raio por passo): não pula uma mureta fina.
- **Desenho:** os elos são instâncias de um elo só, postos ao longo dos nós, um deitado e o outro em pé (o mesmo elo de antes).
- **O dado bate nelas:** caixas que andam com a corrente, uma a cada meio metro.
- **O tranco ficou menor** (`scene.ts`, `quakeTick`: 0,6 e 0,22 rad/s). Com corpo, o de antes as jogava contra a mureta da galeria, na cara de
  quem está na beira. Agora elas deitam juntas para o lado da galeria, encostam nela e voltam. É uma linha só, se o Pedro quiser mais forte.
- **A roda** gira com a diferença entre as duas correntes dela, como antes.
- **Custo:** ~0,4 a 1,2 ms por quadro enquanto balançam (no navegador sem placa de vídeo dos testes); paradas por 1,5 s, elas dormem e não
  custam nada até o próximo tranco.
- **Conferência:** `__c2descida().conferir(r)` mede quanto um ponto da corrente (a cada 5 cm) entra em qualquer caixa, parede, na roda ou no
  arco, e a menor distância entre duas correntes. Na cena de verdade (o jogador anda até a beira, a Casa pende), quadro a quadro: **0 cm de
  entrada** em todos os quadros e as correntes nunca a menos de 20 cm uma da outra (o diâmetro). Testado também com o tranco antigo e com o dobro
  dele: 0 cm.

### 124.2 · A conferência de colisão de todas as salas (`src/scene/colcheck.ts`, `tools/verify_colisao.mjs`)
Uma coisa que se repete, e não olho: `node tools/verify_colisao.mjs [--detalhe] [--sala N] [--resolvidas] [--grao G]` abre o jogo (`?cap2=1`) e,
em cada sala, pergunta ao gancho `__mdd.colisao(i)`:
1. **Onde o jogador chega:** anda numa grade de 10 cm com as regras do motor (o círculo de 0,3 m contra os `rects` na altura dos pés,
   `clampPlayer`, o chão de `groundY` escolhido pelos pés, as paredes dos corredores de ligação; as passagens para as salas vizinhas ficam tampadas).
2. **O que se vê:** cada malha visível e sólida, amostrada na superfície a cada 8 cm.
3. **Buraco do jogador:** um ponto da superfície a menos de 20 cm de onde o centro do jogador consegue ficar, na altura do corpo (de 30 cm acima
   do chão daquele ponto, o degrau que o motor sobe sozinho, ou 45 cm numa escada, até 1,85 m).
4. **Buraco do dado:** um ponto até 2,5 m acima de um chão que o jogador pisa (a 1 m dele), acima do chão do dado, fora de toda caixa (folga de
   5 cm) e dentro dos limites de `clampDie`.
5. Os pontos viram **montinhos** (um objeto) e o relatório dá o lugar, o tamanho, de onde o jogador encosta e a malha.

**O que não precisa de colisão** (o critério): o que não é malha (chamas, brilhos, partículas, linhas); o invisível; o transparente que é luz;
os decalques e escritas (`polygonOffset`: fuligem, musgo, riscos, sombras de contato, tapetes); a parede de fora leva junto o que sai menos de
12 cm dela (relevo, argola, pano rente); os **miúdos** (menos de 20 cm acima do que está embaixo: lascas, uma vela num nicho, um livro na mesa);
os personagens (cada sala põe a caixa do Escrivão onde ele está); e o que a sala marca com `userData.noCollide` (sempre com o motivo no código).
`userData.walkOver` = o dado bate, o jogador passa por cima. `kit.bake` agora junta as peças respeitando essas marcas.

**Ganchos de teste** (só em desenvolvimento): `__mdd.colisao(i, { G, trace: [x, z] })` (o relatório de uma sala; `trace` devolve o caminho
do jogador até um ponto, para achar por onde ele vaza), `__mdd.boxesNear(i, x, y, z, r)` (as caixas do dado perto de um ponto), `__mdd.pick()`
agora devolve também o triângulo acertado; `__c2descida().conferir(r)` e `.custo(n)` (as correntes).

**Ferramentas novas:** `kit.solid(objeto ou caixa, { pad, rect, box, floor })` (a caixa vira `rect` do jogador, com a altura, e `box` do dado);
as caixas do dado nos aros de porta e entrada (`ringBoxes`, o arco em gomos de 10°), no nicho, no batente, na pilastra, na lousa de parede (até a
boca dos lampiões, 15 cm), no nicho da gema, na mísula das prateleiras (com `rect`), no focinho dos degraus de `stairs`.

**Antes e depois** (montinhos = objetos; as salas como o jogador as encontra; o "antes" é o código de antes medido com a mesma régua):
**284 antes (61 do jogador, 223 do dado) → 0 depois, nas 26 salas**, e 0 também com cada sala resolvida (`--resolvidas`: o jogador vai até
ela, portas abertas, grades em cima, pilares de pé). Os que mais tinham: a Biblioteca (11 / 30), a Escadaria (3 / 18), o Fio de Fogo (6 / 15), o
Fogo que Corre (7 / 15), a Ponte de Frases (5 / 13), os Nichos (9 / 12), os Banhos (0 / 12). O chão que o jogador alcança encolheu só onde
entrou um objeto sólido (as quatro alas da Biblioteca, as galerias dos Nichos, o balcão do Fio e o fundo do fosso continuam alcançados) e onde
antes se saía da sala pela parede (os Nichos e a Escadaria).

**Buracos de verdade que a conferência achou** (além dos objetos sem caixa):
- **Os Nichos:** com a entrada do lado, a parede da frente da 1ª célula não tinha nada atrás; o jogador saía da sala por ela (`walk` de teste:
  de z 1,3 a 9,5). E o dado caía pelo chão da câmara alta (agora sólido).
- **A Escadaria:** do patamar do meio, o jogador atravessava a parede do fundo (caía lá fora); do patamar da frente, a parede acima da entrada.
- **A Ponte de Madeira:** o canto da última peça da rampa vinha um fio abaixo de `ZN` e caía na conta do lado oeste: um bloco torto de 0,9 m no pé
  da rampa, que o jogador atravessava (folga de 1 mm em `rampY`).
- **O Tribunal:** a pedra do altar ficava no meio do chão até o 1º quadro da sala (de longe, com a sala parada, aparecia lá).
- **A Biblioteca:** o rodapé atravessava o chão das quatro passagens das alas.

**O que se mexe e agora não atravessa nada:** as correntes; a balança (o travessão em oito pedaços, os pratos, a agulha do fiel e os pesos que
caem no prato); a calha da Ponte de Madeira (seis caixas que a seguem quando cai e quando a Casa repõe outra); o contrapeso das grades do Peso;
a pedra do altar; o Escrivão debruçado na Galeria (a caixa some com ele); a grade da Lousa (já tinha).

**Deixados de fora de propósito** (com o motivo no código):
- tochas de parede e tochas de pé (alvos do Fogo; quem segura o dado é a mesa, o poste, o gradil);
- a boca dos alvos do Fogo: as brasas do braseiro, o cesto dos fogaréus, a tigela do soquete frio e do braseirinho da balança (o dado tem de
  chegar a 36–55 cm do meio; uma caixa na boca o seguraria fora, vindo de lado). O suporte embaixo de cada um é sólido;
- os panos e a vara deles (finos, rentes à parede ou dentro de gaiola com caixa; o Fogo os queima pela distância);
- **a decidir (enigmista):** os pesos pendurados da Balança (a corda CURTA tem 30 cm entre dois pesos, menos que o dado); as canaletas no ar
  do Fogo que Corre (barrar o jogador fecharia a circulação; no dado, mudariam o arremesso de um puzzle com tempo); a corrente que corre em A
  Placa (passa por cima do muro de G1); a calha da Ponte de Madeira só para o jogador (34 cm; barrar fecharia a passagem entre as casas 1 e 3).

**Decisão do Pedro (§124):** as duas exceções de circulação ficam como estão. O jogador passa pelas canaletas no ar do Fogo que Corre, e na Ponte de
Madeira passa por cima da calha, que só barra o dado.

## 125. Regra acima das outras: o mapa antes das salas (pedido do Pedro)

Em todo capítulo novo, a primeira coisa a fazer, antes de gerar qualquer sala, é a planta (o mapa). Ele faz parte da lore: os furos redondos de
luz desenham as faces do dado no mapa do caderno (§73), e as salas têm de caber nele. Por isso, nesta ordem:
1. a planta do capítulo inteiro, encaixada nas anteriores;
2. os furos com a prova numérica da face e a conta dos 21 conferida;
3. a aprovação do Pedro, com a imagem;
4. só então as salas.

Está no topo das regras do `CLAUDE.md` e nos quatro agentes. O capítulo 2 começou com duas salas antes da planta (O Poço de Carga e A Placa, atrás
de `?cap2=1`); a planta dele foi aprovada e as duas já estão no lugar dela (§126).

## 126. A planta do capítulo 2, aprovada, no jogo

O Pedro aprovou a planta do cenógrafo inteira (`docs/cap2/planta.md`, `docs/cap2/planta_cap2_faces.png`): a espiral em volta do salão de pesos ao
norte do capítulo 1, a face 4 num quadrado exato de 32 m nos cantos do salão (s4, s14, s7, s11), as quatro abas do mapa, o Poço de Carga girado
para o oeste e A Placa no bolsão do oeste (com o corredor de 34 m por baixo do Vestíbulo), e a porta nova, a porta alta e o elevador da
Biblioteca. Sobre o corredor longo, o Pedro pediu: «colocar algumas coisas no meio... na primeira vez que o jogador passar, acontecer algum tipo de
tremor, poeira, algum tipo de mini evento... bem iluminado... coisas nas paredes para o jogador ficar sempre incentivado e curioso a continuar»
(§126.1).

**O que já entrou** (tudo só com `?cap2=1`):
- `tools/planta/planta_cap2.py` grava `src/scene/planta_cap2.json` com as salas do capítulo 2 que **já existem no jogo** (hoje o Poço de Carga e
  A Placa); as outras entram nele quando forem feitas, cada uma com a caixa de verdade (`__mdd.footprints()`), e o quadrado é conferido de novo com
  `__mdd.skyHoles()`. `plan.ts` junta o arquivo ao do capítulo 1. A planta do capítulo 1 (`planta.json`, `planta_cap1.py`) não muda.
- As duas salas no lugar novo; o motor faz os corredores sozinho (Tribunal → Poço de Carga: sai para o norte e vira para o oeste; Poço de Carga →
  A Placa: 7 m para o oeste e 23 m para o norte, a -3,9 m, por baixo do Vestíbulo). Colisão conferida: zero buracos.
- **O mapa do caderno em quatro andares** (`realWorld` no `scene.ts`, `src/book/pages.ts`): 2º andar (de +5 m para cima), térreo (de -3,5 a +5;
  o corte era -4 e desceu meio metro, só para A Placa sair do térreo), subsolo (de -11 a -3,5) e subsolo fundo. Só aparecem as abas que têm sala,
  na ordem do prédio (2, T, S, S2; em inglês 2, G, B, B2). Os **índices** dos andares não mudaram (térreo 0, subsolo 1, os novos depois: fundo 2,
  2º andar 3), porque os riscos do jogador no mapa guardam o índice; a ordem de mostrar fica em `World.tabs`. Nenhuma sala do capítulo 1 mudou
  de aba com o corte novo (conferido nas duas abas).
- **O poço de cada furo nas abas de cima** (`World.shafts`, `drawShaft`): o mesmo aro do furo, sem o céu dentro, em toda aba que tem sala e fica
  acima da sala do furo; só depois de visitada a sala do furo. Assim, quando houver 2º andar, as faces 1 a 4 aparecem juntas nele.

**O que fica para quando as salas existirem:** o salão de pesos vira uma sala do motor (o volume da s18, com a Balança Grande no fundo e a escada
de serviço: a escolha mais simples para o motor, porque as portas de 12 a 16 dão nele); a porta nova, a porta alta e o elevador da Biblioteca
entram com a s8 e a s10 (conferindo as lamparinas e o escritório do Escrivão no 3D); a conferência da C7 com o patamar mais alto da s4.

### 126.1 O corredor de carga (cenógrafo, pedido do Pedro)

O corredor de ligação do Poço de Carga até A Placa tem ~30 m em L (7 m para o oeste, 23,4 m para o norte, a -3,9 m) e passa por baixo do
Vestíbulo. Pedido do Pedro: no corredor comprido, coisas no meio, bem iluminado, coisas nas paredes que deixem o jogador curioso para seguir, e na
1ª passagem um mini evento (tremor, poeira).

- **O gancho no motor** (o mínimo): uma sala pode vestir o corredor que sai da porta dela, `Room.dressCorridor(pts, y, toRoom)` (`types.ts`),
  que devolve um `CorridorDress` (`connector.ts`): `holes` (furos no teto, o corredor parte a laje em volta), `plain` (sem a vida genérica de
  `decorate`) e `build` (monta no kit do corredor, no mundo, antes do `bake`; o que vai para `kit.solid` vira `rects` do corredor). O `scene.ts` só
  passa o vestido para o `buildConnector` no laço dos corredores. As luzes e as caixas do dado do corredor ficam com a sala dona (o dado e o rodízio
  de luzes são dela), convertidas por `toRoom`. Hoje só o Poço de Carga usa (`c2descida.ts` → `src/scene/corredorCarga.ts`).
- **O lugar** (capítulo 2: verga, ferro, água): trilhos de ferro sobre dormentes no chão, com a curva na esquina e um **carrinho tombado** no
  canto de fora (descarrilou ali; a carga de pedras espalhada); **vigas de ferro** em I sobre pilastras de pedra lavrada a cada 3 m (o ritmo);
  **lampiões** pendurados nas vigas (a gaiola é uma silhueta escura em volta da chama; o próximo sempre à vista) e um num braço de ferro na
  esquina, em cima do carrinho (do começo do corredor, é ele que chama até a curva); dois **ganchos de carga** pendurados (a ponta a 1,95 m: passa-se
  embaixo); nas paredes, um a cada vão e alternando os lados: a argola com a corrente frouxa logo na saída, os riscos da carga na altura do fardo,
  a contagem de alguém, um **contrapeso velho** encostado (sem número nem marca, com o toco de corrente na orelha), a régua de ganchos com um rolo
  de corda, a figura a giz de quem passou, a corrente entre duas argolas, o desenho a giz da luz do poço logo ao lado da grade, um contrapeso
  partido com as lascas e o pedaço de trilho arrancado, e o desenho da porta perto da saída.
- **Debaixo do Vestíbulo**: o teto foi **escorado** (dois quadros de madeira, com mãos-francesas), rachado e pingando (uma goteira com a poça);
  a linha da umidade sobe nas paredes. Depois, a **grade no teto**: um respiro quadrado de 0,9 m que sobe 1,05 m e acaba no **fundo das lajes do
  chão do Vestíbulo**; a luz fria do poço do Vestíbulo entra pelas **juntas** entre as lajes (não há buraco no chão do Vestíbulo: o respiro para
  a 15 cm do chão dele, e o corredor nem é desenhado quando o jogador está lá em cima). Embaixo, o facho fraco e um pouco inclinado (a luz vem de
  lado, do poço), a poeira fina dentro dele, a poça de luz com a sombra das barras, musgo e chão molhado onde a luz cai, e uma luz fria fraca
  (um emissor do pool). Não é redonda e não entra em `skyHoles`: não conta entre os 21 furos.
- **O mini evento** (uma vez só, marco `corredor1` em `progress.ts`, salvo): 3 m antes da 2ª escora (dali a grade fica 6 m à frente, o gancho
  logo adiante e o lampião de trás). **A Casa se acomoda lá em cima** (`houseSettle`: um estrondo surdo, abafado pelo chão do Vestíbulo, a pedra
  rangendo devagar e o pedrisco caindo; os mesmos sons do fim do capítulo, menores). Ninguém arrasta nada: a 1ª versão tinha um arrasto com a
  sombra de alguma coisa passando pela grade, e o Pedro perguntou «o que alguém estaria arrastando?»; sem resposta na história, saiu, e o evento
  ficou sem texto. O pó que se solta entre as lajes faz o facho da grade tremer; o chão **treme** de leve por 1,15 s (`ctx.shake`,
  o passo a ~55%: ninguém para); o dado da mão estremece; o **pó cai** das juntas do teto à frente, do chapéu da escora e pela grade (um desenho
  só, só durante o evento; o da grade pega a luz fria); os lampiões **balançam** (a luz anda com a chama: a sombra mexe na parede) e os ganchos
  também, e tudo assenta em ~8 s. Sem texto. Fora do evento, os lampiões oscilam a chama e quase não balançam.
- **Colisão**: tudo o que se vê no corredor é sólido (`kit.solid`); conferido com a mesma conta da `colcheck.ts` numa "sala" feita do corredor:
  zero buracos. **Desempenho**: tudo parado num lote por material; 6 emissores (5 lampiões e a luz fria da grade) emprestados ao pool; nenhuma
  sombra nova além das que o motor já dá às chamas.


## 127. A sala 2 do capítulo 2: Os Quatro Pratos e a balança do Peso (`?cap2=1`)

A 1ª sala feita **a partir da planta aprovada** (§126): `src/scene/rooms/c2pratos.ts`, por baixo da ponta oeste da Cisterna (origem no plano
12 · 33,5, anda para o norte), 12 × 23 m, o teto a +3,3 (em cima fica o chão da Cisterna) e a **2ª metade 2,5 m abaixo** da 1ª, por uma escada
entre dois maciços de pedra depois da grade do meio. Ficha s2 de `docs/cap2/puzzles.md`; solução no `PUZZLES.md` («Sala 27 · Os Quatro Pratos»);
`tools/verify_c2_pratos.mjs`. A ferramenta `planta_cap2.py` ganhou a caixa de verdade dela (`S[102]`) e a grava em `planta_cap2.json`; o quadrado
da face 4 e as conferências continuam passando.

**A balança** (`makeScale`, no fim de `src/scene/pesoFisica.ts`; a máquina das salas 2, 7, 10, 12, 14, 15, 17 e 18): poste com o eixo, travessão de
ferro, dois pratos (bandejas rasas penduradas por quatro varas), o fiel contra um mostrador e, embaixo de cada prato, o **batente** (o prato encosta
nele no fim do curso) com MAIS e MENOS talhados; IGUAL no poste. O mais pesado desce, IGUAL volta ao meio (uma mola amortecida: passa um pouco e
assenta). PEQUENO = 1, GRANDE = 2, o dado de Peso = 2 parado no prato (com outra face, «Leve demais»); o dado parado anda com o prato. As pedras
presas ficam na metade de trás do prato, com uma cinta de ferro; o dado pousa na da frente (o encaixe, `sockets`). **Travada** (`locked`): os pinos
de ferro seguram o travessão no meio até `unlock()`; `lock()` a traz de volta ao meio e os pinos entram. A sala diz quando as palavras falam (`show`).

**O julgamento** (2ª metade): o dado de Peso parado num prato de uma balança travada. Os pinos saem, ela vai para o lado e assenta; na porta
«IGUAL TRÊS PEQUENO CONFIRMADO», cada palavra por si (IGUAL = no meio; TRÊS PEQUENO = o outro prato tem exatamente três pequenos). Certo: CONFIRMADO
e a porta abre. Errado: 2,2 s com as palavras à vista, o escuro (2,5 s), e no escuro os pinos voltam. **O veredito é o que a Casa pesou no POUSO**
(conferência do enigmista): recolher o dado durante o julgamento não muda nada (antes, quem recolhia cedo da X, a certa, levava o escuro: um erro
de execução com cara de erro de ideia); e não cancela, para não virar uma espiada grátis. A grade do meio sobe quando «IGUAL DOIS PEQUENO» fica
verdadeira por 0,8 s e **fica aberta** (a volta é livre).

**Para o cenógrafo** (leitura, apontada pelo enigmista): os pinos de frente são só duas argolinhas (pedem presença: um ferrolho atravessado em x,
à frente do eixo, em ferro claro); MAIS e MENOS a 0,31 m do chão caem no rodapé da tela a 4 m, e aceso é pouco mais claro que apagado; PEQUENO e
GRANDE quase iguais no celular a 3 m; o dado (0,44 m) esconde a pedra presa do prato do encaixe.

### 127.1 Os Quatro Pratos: a arte e a leitura (cenógrafo)

Só aparência, leitura, colisão e vida: massas, quem julga, quando a grade e a porta abrem, o veredito no pouso, as posições das balanças, dos
encaixes e das frases não mudaram (`verify_c2_pratos` e a solução inteira no navegador conferidos depois).

**A balança** (`makeScale`, vale para as salas 7, 10, 12, 14, 15, 17 e 18):
- **O ferrolho** no lugar dos pinos: uma barra de ferro liso, claro e azulado (sem a textura do ferro velho, que a apagava contra o travessão; branca,
  ela pegava o laranja da tocha e brilhava como escrita acesa), deitada em x logo abaixo do travessão e à frente do eixo, passando por um passador
  no garfo e por uma **alça pendurada no travessão**. Travada, atravessa a alça; destravada, **corre 26 cm para a esquerda**. Só as balanças que
  nascem travadas têm ferrolho (`bolt`, padrão `locked`): a diferença entre as soltas da 1ª metade e as travadas da 2ª se vê de longe.
- **MAIS e MENOS no avental do prato**: uma plaqueta de pedra pendurada na frente de cada bandeja, a ~0,6 m do chão (antes, no batente, a 0,31 m),
  com os glifos maiores (0,17 m); os painéis entram no grupo do prato e **andam com ele** (a palavra está no prato de que fala; a luz dourada nasce
  no mesmo grupo). O batente ficou liso.
- **IGUAL numa cartela** de pedra com capa, presa na frente do poste, a 1,13 m, com o glifo de 0,24 m (no poste de 24 cm ele era um risco).
- **Aceso × apagado**: a palavra apagada da balança reflete só metade da luz (`color` 0,5 → 1 com o `fire`); a cal continua à vista no escuro (o
  brilho dela é o da Casa). Perto de uma tocha, a cal apagada pegava o laranja e lia como acesa.
- **PEQUENO × GRANDE**: a pedra aferida dos pesos é lisa e clara (`lambert` sem textura: uma junta de cantaria no GRANDE fazia dele dois); o
  pequeno 15 × 13 × 15 cm, o grande 24 × 27 × 24 cm (o dobro na altura). Sem cinta no meio e sem tira na frente (desenhavam uma cruz: o grande lia
  como quatro pedrinhas): uma **sapata** de ferro no pé, chumbada na bandeja, com as orelhas dos lados. A bandeja virou **ferro escuro** com a
  borda clara: as pedras saltam dela. As caixas das pedras subiram para 0,27 m: o dado pousado em cima delas continua contando como no prato.
- **Desempenho**: o travessão e cada prato viram uma malha por material (`bakeParts`); com oito balanças, peça por peça passava de 300 desenhos.

**A sala** (`rooms/c2pratos.ts`):
- **O balcão**: os dois maciços ao lado da escada pararam na altura do chão de cima. Passada a grade, o jogador anda pelos dois lados do balcão e
  vê de cima a sala do julgamento inteira (as quatro balanças travadas e a porta) antes de descer. Para a sala de baixo, um **guarda-corpo de
  ferro** sobre um meio-fio (uma mureta cheia de 95 cm tapava as balanças, que ficam a 48° abaixo do olho); ao longo da escada, mureta de pedra a
  partir do 4º degrau (entre ela e o muro da grade, a passagem de 1,35 m da escada ao balcão). `groundY`/`dieFloor` sabem do balcão; retângulos com altura.
- **Verga**: três vigas retas de pedra lavrada sobre mísulas (z = −2,4 e −7,7 em cima; −18,2, mais alta e grossa, no salão de baixo, rachada no
  vão comprido com o estribo de ferro), todas com o fundo bem acima de onde o dado chega e nenhuma por cima de prato.
- **Luz** (oito tochas, todas em parede, com fuligem acima): duas perto da entrada (a 3,6 m da fila; mais perto, a cal apagada lia como acesa),
  duas no muro da grade emoldurando a grade e a frase (a 2 m dela), duas no salão de baixo junto do balcão e duas na parede da porta, acima da frase
  e a 2 m dela. Sem furo de luz (os da face 4 são das salas 4, 7, 11 e 14).
- **Água com causa**: a junta do teto escorrendo junto da mísula (em cima, com o chão encharcado); uma **boca de ferro** na face do balcão (o lado
  da Cisterna) pingando numa poça no salão de baixo, longe das balanças; a linha da umidade no pé das paredes de baixo, menos perto das tochas;
  as duas gotas no som ambiente. Na parede da direita de baixo, duas argolas com uma corrente frouxa.
- **Colisão**: `verify_colisao --sala 27` sem buracos, também com a sala resolvida (`--resolvidas`): mísulas e argolas sólidas.

**O que não deu**: o dado pousado (0,44 m) ainda esconde, **de frente**, a pedra presa do prato do encaixe: para ela aparecer por cima dele seria
preciso pedra mais alta que ~0,4 m, e o dado pousado em cima dela deixaria de contar como no prato (a regra do `onPan`). Ela aparece de lado,
do balcão e da escada. O dado da mão no PC cobre o prato da direita só enquanto a mira está no poste; mirando o prato (o encaixe), ele fica no
meio da tela, livre: nada a fazer na sala.

## 128. A sala 3 do capítulo 2: O Contrapeso e a corrente na roda (`?cap2=1`)

**A sala** (`src/scene/rooms/c2contrapeso.ts`, ficha s3 da 3ª rodada em `docs/cap2/puzzles.md`, nível 4, `tools/verify_c2_contrapeso.mjs`; a
solução no `PUZZLES.md`, Sala 28): a geometria é a do verificador (o objeto `G`, copiado no topo da sala: mude os dois juntos), na caixa da planta
aprovada (`planta_cap2.py`, S[103], a porta na parede leste em z -3,5, por `doorFrame('R', ...)`). Da entrada (E, a 0) vê-se o poço A com o
**píer** no fundo e o **cesto** pendurado rente à borda (a roda A, com IGUAL talhado), o **elevador** rente ao patamar da porta na mesma roda da
**laje B**, e embaixo, a -2,4, a ilha, a laje B e o pé. O dado no cesto ergue o píer; recolhido, o píer fica (IGUAL); da ponta do píer, por cima da
mureta, o dado no elevador o faz descer e ergue a laje B; quem entra no elevador e recolhe o dado de dentro sobe com ele até a placa.
- **As peças são colunas**, como no verificador: o píer vai do fundo até o alto dele (5,6 m), o elevador tem 2,4 m, a laje B 0,75 m; o dado e o
  jogador batem na face delas e ninguém passa por baixo. O chão (`groundY`) é o `cellOf` do verificador com as alturas de agora; o jogador escolhe
  o piso pelos pés só no túnel da p19 e no cesto, e o dado (`dieFloor`) pela altura dele (dentro do cesto ou por baixo dele). Duas frestas de 2 a 5
  cm que o verificador não vê (a ilha e o píer; a laje B e as paredes do poço B) foram fechadas.
- **Os retângulos com altura** andam com as peças (o píer, a grade alta, o cesto, o elevador, a laje B); os parados são os da ficha (as beiradas só
  de descer saem sozinhas: cada região barra quem está mais de 0,3 m abaixo dela). Nos degraus, **nenhum retângulo por degrau**: com o raio de 0,3
  m do jogador, o degrau 0,4 m acima, a 25 cm, barrava quem sobe (a escadinha fica entre o muro de E e a parede; o rebaixo tem um retângulo só, na
  altura do degrau de baixo, que barra quem está no poço B).
- **Cair no poço** (abaixo de -3,3, a não ser em cima do píer ou no túnel; cair de mais de 0,3 m dentro do poço A, mesmo no píer embaixo; ou o
  cesto): `ctx.blackout(2,5)` e `ctx.toEntrance()`; o dado volta à mão e as correntes respondem. Descer junto com o píer não é cair (a p19); descer
  junto com a laje B é (ela vai a -4,8).
- **A p19**: o túnel de serviço sobe da boca, ao pé da parede de E (o píer embaixo), 25 degraus até uma **grade no chão** da entrada, que abre
  quando o jogador vem subindo por baixo e de cima é chão (só sobe); o teto do túnel acompanha os degraus 2,3 m acima. O nicho está lá, vazio: a
  folha p19 ainda não existe em `herpages.ts` (o texto está em `docs/cap2/textos.md` §1).
- **Conferida no jogo** (enigmista, 30/11): a solução inteira andando, e os erros (recolher do chão do pé, recolher na laje B, o dado aos pés no
  píer e o túnel, o elevador fora de alcance da entrada e do meio do píer, cair da entrada); `verify_colisao --sala 28` sem buracos, também
  resolvida. A arte é mínima (blocos, ferro, varas no lugar das correntes, nove tochas): a de verdade é do cenógrafo.

**A corrente na roda** (`src/scene/pesoRoda.ts`, `makeRoda`; serve às salas 3, 8, 9, 15 e à C7): duas peças na mesma corrente, `a` e `b`, cada uma
com a massa dela (PEQUENO 1, GRANDE 2), a altura em cima e `on()` (o dado parado nela). O lado mais pesado desce e o outro sobe o mesmo tanto
(`k`, de 0 a 1, e `ya`/`yb`); **IGUAL, fica onde está**, no fim do curso ou no meio (a catraca freia seco); `held` diz que a catraca segura (iguais,
parada, depois de ter andado: é quando o IGUAL da roda acende). A Casa não pesa gente: conta só o dado de Peso em repouso (2); com outra face,
«Leve demais». O dado parado numa peça anda com ela; o jogador, pela sala (`groundY`; o `vertical` do motor cola quem está na peça que sobe ou que
desce a ~1 m/s). Arranca a 3 m/s² até ~1 m/s; os sons: `chainRun` e `liftStart` ao arrancar, `liftStop` ao parar e `weightDown` no batente.
`turn` (os metros que a corrente correu) gira as rodas. O `pesoFisica.ts` não mudou.

### 128.1 O Contrapeso: a arte e a leitura (cenógrafo)

Só desenho, luz, colisão e a folha p19: o `G`, as caixas e os retângulos que contam, o `groundY`, as massas, as rodas (`makeRoda`) e os tempos não
mudaram (`verify_c2_contrapeso` e os roteiros do enigmista conferidos depois). O que o jogador precisa ver, de onde:

- **A linguagem do peso**: o que PESA é **pedra aferida**, lisa e clara, a dos pesos da balança (§127.1): o **píer** e a **laje B** (os GRANDES:
  uma laje clara de 0,9 e 0,75 m, sem junta nenhuma, com cantoneiras e duas cintas de ferro, num fuste escuro), as **duas pedras do cesto** (cada
  uma na sapata de ferro) e o **PEQUENO** preso no elevador (o desenho do PEQUENO da balança, 30 × 26 × 30 cm, na sapata com as orelhas). O resto é
  estrutura: pedra escura, ferro. Lá embaixo, no começo, o píer claro e aceso no fundo do poço é a primeira coisa que o olho acha da borda.
- **As correntes correm** (`pesoRoda.ts`: `rodaWheel`, `rodaChain`, `arcOver`, para as salas 8, 9, 15 e C7): os elos ficam presos à orelha de uma
  peça e andam por cima da roda até a outra (uma malha por corrente, um elo instanciado); a roda gira o mesmo tanto (`turn / r`, o sentido tirado do
  lado da peça `a`); a **catraca** é a roda dentada no mesmo eixo com a lingueta que bate de dente em dente enquanto a corrente corre. A corrente
  e a roda ficam fora da colisão automática; a sala põe as caixas e os retângulos onde elas passam ao alcance (os trechos que descem até as peças
  andam com elas: o retângulo só barra quem está na altura da peça ou acima).
- **A roda A** é grande (2,5 m), pendurada no garfo da viga de x 8,2, **de frente para quem entra**, com o cesto vazado de um lado e a corrente
  do píer do outro: da entrada, píer e cesto se leem como uma corrente só. O **IGUAL** está numa cartela de pedra presa no garfo, na frente do
  cubo (parada; a roda gira atrás dela), a 2,1 m, na altura de quem olha da borda; acende como antes (`held`). A roda e o garfo têm três caixas
  que seguem o aro e um retângulo que só alcança a borda norte do píer em cima.
- **A roda B** fica na viga de x 12,15, por cima da quina da mureta: a laje B pendurada de um lado (x 11,7), o elevador do outro (pela orelha no
  canto sudoeste, x 12,6), na mesma roda. Do elevador sai a corrente para cima; da entrada se vê a corrente descendo ao poço B.
- **Verga, não arco**: quatro vigas retas de pedra lavrada de parede a parede, em mísulas (as duas das pontas rachadas, com estribo), tudo acima de
  3,45 m (o pico do dado é 2,41). Trilhos de ferro onde as peças correm (na parede do patamar, dentro do poço do elevador; nas duas paredes do poço
  B). O elevador: chapa de ferro lisa (a ferrugem da textura, debaixo do lampião, virava pontos vermelhos, que liam como brasa) com caixilho, e a
  armação escura com as diagonais, que é o que se vê do pé quando ele está em cima.
- **A luz**: um **lampião** pendurado do teto sobre o elevador (da ponta do píer, a metade de lá da plataforma, onde a mira cai, fica no claro; da
  entrada, é o ponto de luz que chama o olho para o elevador); uma **tocha no fundo do poço A**, junto da boca do túnel, que acende o píer lá
  embaixo e se reflete na poça ao pé da parede (a água escorre da parede da entrada); tochas na parede sul (a ilha e o poço B, o pé, e uma alta, de
  frente para a roda B); na parede norte, uma no canto da entrada que dá de lado na cartela do IGUAL e no cesto. Todas a 1,6 m ou mais das
  escritas. **A parede sul faltava** acima do chão da entrada de x 4 em diante (a `buildEntrance` gira a forma meia volta: numa sala que não é
  simétrica em x, ela cobre -x1..-x0); o resto dela entrou só como desenho (os retângulos da entrada continuam os mesmos). Era o breu do lado
  direito de quem olha da entrada.
- **Por aqui não / por aqui se desce**: a grade alta do píer virou um gradil de lanças juntas, com três travessas e os mourões das pontas mais
  grossos (uma malha por material; a mira continua batendo no plano invisível dela); a borda sul sem grade tem a pedra polida de quem pula, e
  embaixo, na ilha, o chão batido onde se cai. A escadinha e o rebaixo têm **degraus gastos** (o meio de cada piso polido, um desenho só com os do
  túnel) e **corrimão de ferro** na parede sul (sólido, rente à parede: tira 6 cm do degrau).
- **O túnel da p19**: o teto em degraus de pedra lavrada, os degraus gastos, a **grade no chão** de barras num caixilho (vê-se o escuro e os degraus
  por baixo; a mira e o giz pousam num plano invisível no lugar dela) e, no pé da parede da entrada, ao sul da boca do túnel, **o nicho**: um vão
  de verdade de 0,45 × 0,45 m e 0,25 de fundo, na altura do peito de quem está no píer embaixo, junto da ponta oeste (é o lugar da ficha, `nicho.xMax`
  7,6); com o píer em qualquer outra altura, a coluna dele o tampa. A **folha p19** fica encostada no fundo do vão, inclinada (deitada no peitoril
  ela sumia), em papel pálido (o amarelado, na luz quente, virava um ponto laranja, que lia como brasa); «Pegar a folha» só lá embaixo (no túnel
  ou no píer parado no fundo, junto da boca), e ela vai ao caderno (`diary.addPage('p19')`). No túnel, a boca e o nicho pegam o claro da tocha
  do poço (uma luz fraca, que com o píer em cima fica dentro dele).
- **A água com causa**: o escorrido da parede da entrada para a poça no fundo do poço A; a junta do teto no canto nordeste do poço A; no pé, a
  junta que pinga numa poça com o chão encharcado em volta, longe da tocha; a linha da umidade no pé das paredes do pé e do fundo do poço A. As
  gotas do som foram para onde as juntas estão.
- **A entrada**: um contrapeso de reserva no canto noroeste (o monólito escuro, sem marca, preso à parede por uma corrente: não é peso de puzzle).
- **Sem furo de luz** (os da face 4 são das salas 4, 7, 11 e 14).
- **Desempenho**: as partes paradas num lote por material; cada peça que anda é um grupo com uma malha por material; cada corrente é um desenho
  só; 11 tochas e o lampião, emprestados ao pool de luzes reais.

**O que não deu**: o PEQUENO no chão do elevador **não se vê da entrada** (a mureta de 0,7 esconde todo o piso do elevador de quem está a 0 em E;
da entrada só passaria uma coisa com mais de ~0,5 m de altura). Vê-se da ponta e da metade de lá do píer, do pé e do patamar. Da entrada, o que
diz que o elevador pende é a corrente que sobe dele até a roda B e o lampião em cima dele.

## 129. A sala 4 do capítulo 2: A Casa das Máquinas, a grande descida (`?cap2=1`)

O respiro 1 do capítulo (área livre, sem trava; ficha s4 de `docs/cap2/puzzles.md`), feito a partir da planta aprovada: `src/scene/rooms/c2maquinas.ts`,
no canto noroeste do salão de pesos. `planta_cap2.py` ganhou a caixa de verdade (`S[104]`, a mesma da estimativa: 23 × 22 m, origem no plano 40,5 · -26,
anda para o norte), grava a sala em `planta_cap2.json`; `--checar` sem problemas e o quadrado da face 4 continua exato (32 m de lado, 90°). Entra-se
pelo sul (o corredor de 24,5 m que vem da porta leste do Contrapeso), a -6,4; sai-se pela parede leste em z -38 do plano, no chão do salão, a -14
(`exitDy` -7,6). O teto fica a -2,9 (em cima vêm a Lacuna e a Lousa de Giz).

**O lugar** (a sala-quadro `cap2estilo.ts` em grande): a casa das máquinas do peso, de verga. O **patamar** da entrada, com guarda-corpo de ferro
vazado sobre o meio-fio (dali se vê o salão inteiro, 7,6 m abaixo; um parapeito cheio esconderia a grade); a **rampa de carga** desce rente às
paredes, 1:4 como a da sala-quadro, com frisos atravessados e guarda-corpo de ferro: a rampa 1 para o norte, ao longo da parede oeste, até o
**descanso** no canto noroeste (a meio caminho, a -3,6), e a rampa 2 para o leste, ao longo da parede norte, até o pé, a 4,4 m da parede da porta.
Sempre com o salão à direita. As tochas da parede norte descem em degraus junto com a rampa (de longe, desenham o caminho). Dois **pilares grossos**
no salão seguram três vigas de ferro em I no teto (de parede a parede, nas mísulas) e as duas vigas de pedra da C7; barrotes de pedra entre as
vigas de ferro. No canto sudeste, o **furo** estreito (um dos quatro da face 4, `skyHoles`, no plano em 52 · -28, conferido com `__mdd.skyHoles()`):
o facho frio cai 11 m até a poça e o limo; ao lado, a **roda grande** presa no teto, com a corrente que sai de uma boca de ferro na parede leste e o
**contrapeso** escuro pendurado no ar, por cima do poço dele (respira dois dedos num ciclo de 13 s: a máquina do outro lado). Na parede leste, as
argolas com a corrente frouxa e a porta com as duas luzes.

**O relevo do E** (o achado de E, puzzles.md §s4): na parede oeste do patamar, bem na cabeça da rampa (quem vai descer anda de frente para ele). Uma
tábua da série de relevos (`achados.ts`, tipo novo `'e'`): em cima, dois braseiros acesos (três línguas talhadas) com o glifo E entre eles,
talhado de verdade (`kit.inscribe`, vai ao caderno); embaixo, depois de um friso, um aceso e um apagado (só os carvões, sem fumaça) e o meio liso. O
traço é cal fosca: `achadoRelief` ganhou `tone` (aqui 0,55), porque a cal inteira, na luz da sala, pegava o laranja e o brilho do pós-processo e lia
como escrita acesa. [narrador] confere a figura.

**A folha p20**: no descanso, num nicho de pedra lavrada na parede norte, de frente para quem chega pela rampa 1, com o toco de vela no peitoril; ao
lado, encostada na parede oeste, a coberta enrolada sobre um pano (ela dormiu no meio da descida: «Pesa mais quando eu durmo»). A folha e o «Pegar
a folha» (`diary.addPage('p20')`) só aparecem quando a página existir em `HER_PAGES` (o texto está pronto em `docs/cap2/textos.md` §1); até lá, o
nicho fica vazio.

**A constelação C7** (a regra é do enigmista: `src/scene/c7.ts`, `makeC7`; a sala entrega o gancho `C7Hook`): nove postes de tocha em grade 3×3 de
passo 3 m (o poste na altura a 1,8 m, a chama a 2,55; os números que o enigmista conferiu contra o alcance do dado), as duas vigas de pedra logo
atrás da fileira do fundo e da da frente, com a canaleta de ferro na face sul, bem em cima das chamas (com o óleo escuro, os bicos sobre as pontas
e a faixa de fogo escondida), do contraforte no arrimo da rampa 1 à mísula do pilar. Os postes 0 e 8 afundados 1,3 m num poço justo, cada um com
um GRANDE de pedra aferida preso na cinta, a corrente que corre de verdade por uma roda pendurada no garfo debaixo da viga (com a catraca e a
cartela do IGUAL, que acende quando a catraca segura) até um cesto de ferro vazado na altura da cintura, para fora da grade (com a pedra dele na
faixa de trás: o do 0 um GRANDE, o do 8 um PEQUENO, pelo `C7_MASS` do módulo). Três iscas apagadas nas paredes do salão, fora das linhas da grade;
as rachaduras frias na frente da grade, no eixo dela; o nicho da gema na face do arrimo da rampa 1. **Resolvida no navegador, na sala de
verdade**: o dado no cesto do 0 e recolher (o poste fica: IGUAL); as tochas 0, 2 e 6; a do 8 lá embaixo; o dado no cesto do 8 (o poste sobe, as
duas vigas correm, o braseiro sobe); recolher (o 8 desce, o braseiro fica) e acendê-lo: o nicho abre com a gema `c7`.

**A luz**: tochas a 42 nas paredes, nenhuma nos postes; duas na face do arrimo, embaixo do patamar (de cima não se veem: a luz cai no chão do salão e
os postes fazem sombra comprida para o norte); névoa de 13 a 44 m e o ambiente a 1,2 (o salão é alto e as paredes ficam longe das chamas: com a
névoa das salas 2 e 3, o salão visto do patamar sumia). **Colisão**: `verify_colisao --sala 29` sem buracos; os blocos das rampas em pedaços que
descem (a altura da ponta baixa + 10 cm), o guarda-corpo em retângulos por trecho. **Desempenho**: o parado num lote por material, cada peça que
anda (os postes, os cestos) uma malha por material; 165 a 182 desenhos por quadro no salão.

**O que ficou de fora / a conferir**: o escuro sem fim no salão (o Contrapeso, sala vizinha ativa, conta como «caiu no poço» quem está mais de 3,3 m
abaixo do chão dele, mesmo fora dele: a regra precisa ignorar `floorAt(...).k === 'fora'`; o arquivo é do enigmista); a folha p20 em `HER_PAGES`
[narrador]; o nome em inglês e espanhol e o subtítulo provisório «O peso desce.» [narrador].

## 130. A sala 5 do capítulo 2: A Lousa de Pedra, escrever com peso (`?cap2=1`)

**A sala** (`src/scene/rooms/c2lousapedra.ts`; ficha s5 da 3ª rodada em `docs/cap2/puzzles.md`; nível 4; `tools/verify_c2_lousa_pedra.mjs`; a
solução no `PUZZLES.md`, Sala 30). É a 1ª sala do capítulo que mistura o Fogo e o Peso: a camada nova é a mistura, e a lógica fica no nível da
s3 (puzzles.md §0.1).
- **Onde fica:** na planta aprovada, S[105] em `planta_cap2.py`, girada para o leste (`Room(105, 'E', 64, -38)`), a -14. Entra-se pela parede
  oeste, 4 m depois da porta da s4, no chão do salão de baixo dela (`exitDy` -7,6). Sai-se pela parede leste, as duas portas no meio.
- **A caixa:** 10 × 24 m e 4,4 m de altura. A estimativa tinha 13 m de largura; as três grades e os corredores em volta pedem 10. `--checar` não
  acusa nada, e o quadrado da face 4 não muda (a s5 não tem furo).
- **As três seções:** cada lousa tem uma grade 3×3 de placas (`makePlate`, passo 1,8 m) e, no fundo, uma parede com arco: G1 e G2 (`makeGate`,
  sem postigo) e, na porta, a parede do fundo da sala.
- **A geometria** é a do verificador (`LOUSAS` e `GEO`, copiados no topo da sala: mude os dois juntos).

**A mecânica:**
- **As pedras:** cada grupo pendurado é uma pedra sozinha ou uma barra de ferro por cima de duas pedras, com o olhal no meio. Uma corda vai do
  alto da pedra (ou do olhal) a um argolão no teto. As pedras ficam a 2,1 m, acima da cabeça, e fora da colisão, como os pesos da Balança.
- **A queima:** o dado de Fogo que passa a 24 cm da corda a queima. A cena do dado queimando o para ali, e ele volta à mão. A corda solta 0,8 s
  depois da cena; o grupo cai, pousa na placa e a afunda (`makePlate` ganhou `load`, «outra coisa pesa aqui»). Caído, ele é sólido: as pedras e
  a barra (a diagonal em pedaços).
- **A mira:** a mira de Fogo realça a corda (`fireAim`). O arremesso que mirou uma corda só queima aquela; a ajuda de mira (`fireNear`) também
  só vai a ela.
- **As cordas e a leitura:**
  - só se queima na lousa da seção em que o jogador está;
  - a N-ésima corda esfria as outras, e a corda fria responde com o som de erro;
  - quando as N caíram e o dado de Peso descansa 0,6 s numa placa livre, a Casa lê.
- **O dado na placa:** o de Peso fica (`holdsDie`). O de Fogo volta sozinho e não ouve «Leve demais», porque arremessado ele cai nas placas o
  tempo todo (`makePlate` ganhou `quiet`).
- **O certo:** a cópia fica de ouro, o modelo e «ACENDER N» acendem e a grade sobe (na porta, a porta abre).
- **O errado:** a cópia pisca o desenho errado por 1,4 s e vem o escuro (2,5 s). No escuro, as pedras daquela lousa sobem e o dado volta à
  mão. As outras lousas não mudam.

**A leitura** (conferida no PC e no celular):
- **O modelo e a cópia ficam lado a lado, à esquerda do arco,** a 1,35 m, com «ACENDER N» e os soquetes em cima, a 1,85 m. À direita, o dado
  da mão os cobria. A linha do olho até eles passa por baixo das pedras penduradas, de qualquer ponto da grade (o verificador mede: 23 cm no
  pior lugar).
- **As pedras são lisas e mais largas que altas.** Com o PEDRA talhado nas faces (três pontos num quadro), uma pedra cúbica lia como um dado
  mostrando três, numa sala em que os pontos são números. O nome fica no pedestal da pedra de amostra, logo depois da entrada (o achado de
  PEDRA, como um rótulo do Museu).

**O que mais está na sala:**
- **A grade para o fundo do salão** (o atalho da planta, que só abre depois da s18), na parede sul, na lousa 2 (`GRADE_Z`; plano x 74). A
  planta ganhou o ponto novo; a vista preparada atrás dela está no §130.1.
- **Colisão:** `verify_colisao --sala 30` sem buracos, também resolvida (os soquetes têm retângulo; o dado não entra no vão da grade do salão).

**Para os outros:**
- **[cenógrafo]**
  - a arte inteira; a barra tem de ler «uma corda, duas pedras» de baixo e de longe (hoje é um ferro fino);
  - a cópia vazia é escura demais no celular;
  - a vista do salão pela grade, quando a s18 existir.
- **[narrador]**
  - o nome nos três idiomas (proposta: `'A Lousa de Pedra': T('A Lousa de Pedra', 'The Stone Slate', 'La Pizarra de Piedra')` em
    `roomnames.ts`);
  - o subtítulo provisório «A pedra escreve.»;
  - o título dos autos (sugestão da ficha: PEDRA);
  - a legenda do erro, que hoje é a da Lousa («A Casa não aceitou / Não era isso.»).

### 130.1 A Lousa de Pedra: a arte e a leitura (cenógrafo)

Só a aparência, a leitura, a colisão e o desenho por quadro. As soluções, as placas, os alcances, as pedras a 2,1 m, o `groundY`, a geometria de
`LOUSAS` e `GEO`, o modelo e a cópia à esquerda do arco, as frases, a mira das cordas e os tempos não mudaram. Depois da mudança, `verify_c2_lousa_pedra`
passou, as três lousas foram resolvidas no navegador no PC e no celular (com um erro na lousa 2: as pedras voltaram para cima no escuro) e
`verify_colisao --sala 30` deu zero buracos, também com `--resolvidas`.

**O lugar.** É a sala de ditado da Casa: três quadros em fila, e no teto a mesma grade do chão.
- **O teto em grade:** em cima de cada lousa, nervuras de pedra lavrada desenham as nove casas do chão, de cabeça para baixo, 7 cm abaixo da laje.
  De baixo se vê em que casa cada pedra pende.
- **Os furos das cordas:** cada corda sobe por um furo de ferro no teto (chapa, bucha e o escuro do furo), por onde a Casa a puxa de volta no
  escuro. Em volta de cada furo há uma mancha de fuligem velha, macia e transparente, de quem queimou cordas antes. Preta e recortada, ela lia como
  um buraco no teto.
- **A verga do capítulo:** em cada parede de fundo, uma viga de pedra lavrada atravessa a sala sobre duas mísulas (`stoneBeam`, `corbel`), rente à
  parede e acima de 4 m. A do meio rachou e levou o estribo.

**O que pesa é claro, o resto é escuro** (o vocabulário das salas 2 a 4):
- **As pedras** usam a pedra aferida dos pesos da balança (§127.1): lisas e claras, sem junta e sem marca, só com o grão e a quina um tom abaixo.
  O nome continua só no pedestal da amostra. A cor ficou em 0,76 porque, logo acima da cabeça, a luz que anda com a câmera estourava a pedra em
  laranja.
- **O ferro de cada pedra:** um estribo de ferro escuro passa por cima e desce pelas faces de leste e oeste, sem cortar a face da frente. A pedra
  sozinha tem a chapa com o olhal dela em cima.
- **A barra («uma corda, duas pedras»).** Antes era um ferro fino com a textura do ferro velho, que de longe lia como viga de pedra. Agora:
  - um ferro grosso (15 × 8 cm), liso e azulado, o mesmo do ferrolho da balança, deitado nas duas pedras numa sela escura aparafusada no estribo;
  - no meio, em pé, a orelha com a chapa rebitada e a argola grande, onde a corda amarra.

  De baixo e de longe se lê uma corda, um olhal, um ferro e duas pedras. A corda ficou mais grossa (5,5 cm).
- **A amostra do pedestal** é a mesma pedra com o mesmo ferro, deitada um pouco torta e com um toco de corda queimada no olhal. O rótulo PEDRA
  continua no pedestal.

**O quadro de ardósia** (o que o jogador precisa ler):
- Modelo, «ACENDER N», cópia e soquetes ficam num quadro de ardósia escura, verde-azulada, em lâminas, com cantoneiras de ferro e 14 cm de margem.
  Ele é calculado a partir das escritas: as posições e as alturas delas não mudaram, as escritas só saíram até 3,5 cm da parede, junto com o quadro.
- A cal do modelo salta do escuro, e o modelo e a cópia se leem como um par.
- **A cópia vazia:** com o brilho próprio em 0,3, a casa lisa sumia na parede no celular. Agora o brilho é 0,55 (`COPY_GLOW`) sobre a ardósia
  escura, e ela se lê como um quadrado claro à espera. A cor é a mesma de antes: só o ouro diz «certo».
- **Apagado × aceso:** apagadas, as escritas do quadro refletem 62% da luz, como as da balança. A 2 m da tocha, a cal pegava o laranja e lia como
  acesa. Acesas, voltam à cor cheia com a luz dourada por cima.

**O nicho do contrapeso** das grades G1 e G2 lia como uma 2ª porta: um rasgo preto de 1,1 × 4,4 m ao lado do arco. Agora tem:
- o fundo de pedra, na frente do fundo preto do `makeGate`;
- a verga de pedra lavrada a 3,55 m, com a parede cheia em cima;
- a corrente que desce da verga até a orelha do contrapeso e encurta quando a grade sobe.

**A grade da parede sul** (para o fundo do salão, o atalho que abre depois da s18):
- atrás dela começa o corredor da planta: 6 m de pedra com vigotas a cada 1,5 m (o ritmo diz «isto vai longe») e uma boca de pedra lavrada;
- no fim, um pano de névoa fria, clara no meio e no chão, e a única luz fria da sala, fraca, lavando o chão molhado até a grade;
- ela ficou sem tocha do lado: emoldurada pelo fogo, lia como a saída;
- tudo o que fica atrás da parede é `noPlan` e não entra na caixa da sala nem no mapa do caderno.

  **A vista é provisória.** Quando a s18 existir, o corredor segue até ela e o pano sai, para se ver o salão e a Balança Grande por ali.

**O desgaste, com causa:**
- a linha da umidade no pé das paredes;
- dois escorridos do teto só onde não há tocha perto, com o chão encharcado embaixo (as gotas do som foram para lá);
- o chão gasto embaixo dos arcos, na entrada e na frente de cada quadro, onde se para para ler;
- no canto da entrada, longe das lousas, a vela e a contagem riscada de quem passou (`traces`).

**O desenho por quadro:**
- Cada grupo pendurado virou uma malha por material, que anda inteira.
- As molduras e os fundos das 27 placas entram no lote da sala. Para isso, `makePlate` ganhou o `batch` opcional e materiais
  compartilhados, e a laje ficou com três grupos e dois materiais em vez de seis, com a mesma imagem. A Placa e O Contrapeso não passam `batch` e não mudaram de
  cara.
- Os objetos de desenho da sala caíram de 619 para 324.
- Nos quadros inteiros, no PC: na entrada, de 625 para 601 desenhos; olhando de volta do fundo, de 793 para 518; na porta, 234 → 238; na lousa
  2, 426 → 474. As duas últimas sobem porque agora a sala 6 existe e aparece pela porta.

## 131. A sala 6 do capítulo 2: As Gangorras, o peso decide para onde o fogo corre (`?cap2=1`)

**A sala** (`src/scene/rooms/c2gangorras.ts`; a calha em `src/scene/pesoGangorra.ts`, que também servirá à s16; ficha s6 da 3ª rodada em
`docs/cap2/puzzles.md`; nível 5; `tools/verify_c2_gangorras.mjs`; a solução no `PUZZLES.md`, Sala 31). O chão do Fio de Fogo (cap. 1) de novo,
com cinco trechos que viram: a 1ª sala em que o Peso muda o caminho do Fogo, e não só o fim dele.
- **Onde fica:** na planta aprovada, S[106] em `planta_cap2.py`, girada para o sul (`Room(106, 'S', 94, -31)`), a -14. Entra-se pela parede
  norte, em x 94, vindo da porta da s5 por um corredor em L de 13 m; sai-se pela parede sul, em x 94, para a s7. A caixa é a da estimativa
  (12 × 22 m, teto a 4,4 m); `--checar` não acusa nada e o quadrado da face 4 não muda (a s6 não tem furo).
- **A geometria e a rede** ficam num bloco `const REDE = {...}; // fim da REDE` no topo da sala, em JSON puro, que o verificador LÊ do arquivo:
  os dois não se separam.

**A gangorra** (`makeGangorra`):
- uma calha de pedra num eixo de ferro entre duas bochechas, com batentes embaixo das pontas: vazia, ela descansa num batente e FICA (é a
  diferença para a balança, que tem o eixo em cima e volta ao meio);
- o dado de Peso (2) parado numa ponta, fora de uma zona morta de 25 cm em volta do eixo, a vira em 0,5 s (`heavyDrag` no batente); com outra
  face, «Leve demais» (calado para o dado de Fogo arremessado, que cai nas calhas o tempo todo);
- a que PENDE tem uma pedra PEQUENA cintada de ferro numa ponta (1 contra 2): recolhido o dado, volta;
- o IGUAL nas duas bochechas acende enquanto uma IGUAL virada segura sozinha (a lição do Contrapeso);
- o óleo é uma poça escura na ponta baixa, que escorre em 0,9 s quando a calha vira; só então ela está **assentada** e leva fogo;
- a calha entra na `FireGrid` como uma aresta cujas pontas a sala acerta a cada quadro pelo sentido assentado; a queima corre da ponta alta para a
  baixa, com a frente de fogo e a luz andando;
- **a poça que queima:** quando um braseiro pega, as calhas encostadas nele que não levam o fogo dali (descem PARA ele, ou não estão
  assentadas) se gastam: a poça da ponta queima ali num clarão curto e a calha não leva mais fogo (o fogo não sobe).

**A sala:**
- nove braseiros em grade (passo 2,8 m; a linha do fundo em z -15,4), as canaletas fixas no chão (`makeFloorChannel`) e as cinco calhas
  (0–4, 2–4 e 4–8 nas diagonais, 1–2 e 5–8 de lado); nada se cruza (o verificador mede);
- **o mirante** na frente da grade: um patamar de 1,2 m com parapeito, a sacada do Fio em pequeno; sobe-se pela escada da frente e desce-se
  pelas dos lados; de lá a calha mais longe é vista 15° para baixo (do chão, uns 9°);
- **a parede da porta:** FAZER grande sobre o arco; a cópia à esquerda, na mesma altura; «ACENDER UM» e o soquete embaixo da cópia; tochas só
  nas paredes dos lados;
- **o fogo e o dado:** a sala segura o fogo parado durante a cena do dado queimando (o relógio começa com o dado já na mão); o dado de Peso numa
  calha fica (`holdsDie`); depois do erro, volta;
- **a pedra áspera:** o dado de Peso numa calha curta (8,8°) escorregaria até o eixo (no motor, ele chega a g·senθ/atrito = 0,65 m/s, acima dos
  0,45 m/s em que é dado por parado). O `clampDie` da sala para o dado devagar (abaixo de 1,2 m/s) em cima de uma calha. Achado na prova do
  navegador; o verificador agora confere;
- **a leitura:** 2 s depois de o fogo parar. Certo: a cópia de ouro, FAZER acende, a porta abre. Errado: a cópia pisca o que o fogo escreveu
  (2,6 s), o escuro (2,5 s), e no escuro tudo volta (`resetAll`); a 2ª ignição responde só com o som de erro.

**A prova** (`verify_c2_gangorras.mjs`, OK): uma resposta entre 144 combinações; o centro, «virar tudo», «só as do desenho» e o glifo espelhado ou
de ponta-cabeça não fecham; a pedra presa e «ACENDER UM» são necessárias; o verificador roda o motor quadro a quadro (a `FireGrid` com as poças
que queimam: a conta sem ordem erra em 666 de 1440 casos); alcance de cada ponta a ~1,2 m do chão livre (o posicionar vai a 3,2 m); segurar a
que pende depois de acender perde por 0,9 s; os custos de chutar (ao acaso ~25 min, só os pontos do glifo ~16 min, quem entendeu a que pende
~3 min, quem lê tudo 1 tentativa).

**Conferida no jogo** (enigmista, 30/11, PC e celular): a solução mirando de verdade; o hábito do Fio (fogo no centro); «só as do desenho»; a que
pende voltando; o escuro repondo as calhas. `verify_colisao --sala 31` sem buracos, também resolvida (a capa do parapeito do mirante ganhou caixa
própria: sobrava 4 a 5 cm).

**Para os outros:**
- **[cenógrafo]**
  - a arte inteira (hoje é o funcional legível, tema `umida` com o desgaste da água do capítulo);
  - a gangorra legível de longe: a calha inclinada, a ponta baixa escura de óleo, os chevrons; a pedrinha presa da que pende bem visível (hoje é
    um cubo cinza com duas cintas);
  - do mirante, no celular, as calhas escuras se perdem no chão escuro, e o dado da mão cobre o canto da frente à direita (o 8, onde vai o
    fogo);
  - o clarão da poça que queima na ponta baixa tem de ler «o fogo parou aqui» (é o que ensina a regra);
  - a vista de cima do mirante, se a sala ganhar luz de cima (sem furo: a face 4 não passa aqui).
- **[narrador]**
  - o nome nos três idiomas (proposta, já em `roomnames.ts`: `T('As Gangorras', 'The Seesaws', 'Los Balancines')`);
  - o subtítulo provisório «O peso decide para onde o fogo corre.» (nos três idiomas);
  - o título dos autos;
  - a legenda do erro, que hoje é a da Lousa («A Casa não aceitou / Não era isso.»), e a de «Leve demais / Só o dado pesado vira a calha.».

### 131.1 As Gangorras: a arte e a leitura (cenógrafo)

Só a aparência, a leitura e o desenho por quadro. Não mudaram: a REDE (posições, passo, calhas, inclinação, `folga`, `largura`, `eixo`, `ponta`,
`morto`), o mirante, a parede da porta, as escritas, os tempos, o `top`, os `rects`, o `aimPoint`, a pedra áspera (`clampDie`, `GRIP`) nem as
regras de `pesoGangorra.ts`. Depois da mudança, `verify_c2_gangorras` e os outros verificadores passaram; a sala foi resolvida no navegador no PC
e no celular deitado, e os erros «fogo no centro» e «só as do desenho» também foram conferidos, com o escuro repondo as calhas. `verify_colisao
--sala 31` deu zero buracos, também com `--resolvidas`.

**O lugar.** É a casa do óleo, onde a Casa reparte o óleo dos fogos pelo peso.
- **A laje seca:** o chão do Fio de Fogo virou uma laje de pedra seca e mais clara (o mesmo lajeado, fosco e 1,6 vez mais claro), com uma guia
  de pedra lavrada em volta, no meio do chão molhado. Perto do fogo a pedra é seca (`peso.ts`). É ela que faz a rede ler: as canaletas e as calhas
  escuras se perdiam no chão molhado, sobretudo no celular.
- **A verga do capítulo:** sete vigas retas de pedra lavrada em mísulas, uma a cada 2,8 m (o passo da grade), e a última rente à parede da porta,
  por cima do FAZER. A viga do meio da grade rachou e levou o estribo. Entre as vigas, em cima da grade, as nervuras desenham as nove casas, como na
  Lousa de Pedra. Em cima de cada braseiro, no teto, há a fuligem velha de quem acendeu antes.
- **O teto que se vê subiu para 5 m** (`RV`): as vigas ficam entre 4,45 e 5 m. O dado continua batendo no teto de sempre (4,4 m), como nas
  abóbadas do capítulo 1, então nenhum arremesso muda. As mísulas descem até 3,9 m e têm caixa.
- **Quem passou:** dois barris de óleo no canto da entrada, à direita (é daí que a Casa enche as calhas). À esquerda, a vela e a contagem
  riscada de alguém (`traces`). Os dois cantos ficam longe da grade.

**A calha** (`pesoGangorra.ts`, vale também para a s16), no vocabulário das bandejas da balança (§127.1): o que se move é escuro com a borda
clara, e o que pesa é a pedra aferida.
- **O corpo** é de pedra escura. **As duas bordas** são de pedra aferida: de longe, duas linhas claras que mostram a inclinação.
- **O sulco** é de pedra limpa, num cinza médio (o óleo escorreu dali), com chevrons talhados escuros e grossos, de borda a borda, a cada 40 cm,
  apontando para a ponta baixa. É o contrário da canaleta fixa, que é escura e está sempre com óleo.
- O cinza é médio de propósito: claro, ele ficava laranja ao lado de um braseiro aceso, e a calha que não queimou parecia queimada.
- **O óleo** enche a ponta baixa até a borda e passa por cima das bordas claras. É preto, liso e brilha com a luz, com um reflexo frio (um fio
  laranja no óleo lia como brasa, a marca de «acendível»).
- **De longe, a calha é uma barra clara com uma ponta preta.** Quando ela vira, a mancha preta escorre para a outra ponta em 0,9 s.
- **A queima** corre na altura das bordas, por cima do óleo: do chão, um sulco no fundo da calha não se via.
- **A estrutura parada:** o pé de pedra lavrada, as bochechas com capa, o eixo com as porcas e os batentes com a chapa de ferro batida. Tudo
  escuro e no lote da sala (`GangorraOpts.statics`), marcado fora da colisão como antes: está dentro dos `rects` da calha e embaixo do `top` dela.
  A face de fora das bochechas fica livre para o IGUAL.
- **Embaixo de cada calha,** a mancha do óleo que pingou das duas pontas (a calha virou muitas vezes). As cinco manchas são um desenho só.
- **A pedra da que pende** é um PEQUENO de pedra aferida, lisa e clara, de 30 × 26 × 30 cm. Fica numa sapata de ferro chumbada no fundo da calha,
  com as orelhas sobre as bordas e sem cinta na face (a cinta de antes fazia duas pedrinhas). É a peça mais clara da grade: do mirante, ela se vê
  junto do braseiro do meio.

**A poça que queima («o fogo parou aqui»):**
- o clarão é baixo e largo (um fogo de poça, que não se confunde com a chama alta do braseiro ao lado), com a luz da calha piscando na ponta;
- a poça vira carvão (preto com cinza clara);
- na borda de cima da poça, a do eixo, fica uma linha de brasa por 6 s, apagando devagar e tremendo, com a fumaça subindo dali;
- o resto da calha fica limpo, porque o fogo não subiu. Escurecer o sulco inteiro dizia o contrário: foi testado e saiu.
- No erro «fogo no centro», a que pende mostra, ao lado das duas calhas queimadas em laranja, uma barra limpa com a ponta do 4 em carvão, junto
  da pedra.

**O desenho por quadro:**
- Os 48 degraus das três escadas do mirante foram para o lote da sala. Continuam superfície: a mira e o giz pousam neles.
- A estrutura parada das cinco calhas também foi para o lote. Cada calha anda com quatro desenhos (corpo, bordas, sulco, óleo); a que pende,
  com mais dois (a pedra e o ferro).
- Os objetos de desenho da sala caíram de 264 para 203, mesmo com as vigas, a laje, as manchas e os barris.
- O número por quadro varia muito com a sala vizinha à vista pela porta (a s7 entrou agora), por isso a comparação é a dos objetos da sala.

**O que não deu, e fica para decidir:**
- **No celular, do meio do mirante, o dado da mão ainda cobre o canto do 8** e a ponta baixa da que pende. A sala não resolve isso:
  - olhando para o 8, ele fica no meio da tela, livre;
  - de 1,6 m à direita do meio do mirante, olhando quase reto, o 8 ainda fica embaixo do dado;
  - as saídas são do motor (o dado da mão baixar quando o olhar desce mais de uns 20°) ou da planta do mirante (passar o mirante 1,4 m para a
    direita). O mirante está na REDE e o verificador mede a vista dele: não foi mexido.

## 132. A sala 7 do capítulo 2: A Balança Acesa, o que se acende pesa (`?cap2=1`)

**A sala** (`src/scene/rooms/c2balancaacesa.ts`; a balança em `src/scene/pesoRoberval.ts`; ficha s7 da 3ª rodada em `docs/cap2/puzzles.md`;
nível 5; `tools/verify_c2_balanca_acesa.mjs`; a solução no `PUZZLES.md`, Sala 32). A 1ª sala em que o Fogo escolhe os pesos e o Peso fecha a
conta: o que se acende cai no prato, e a balança, as frases e a lei se resolvem juntas.
- **Onde fica:** na planta aprovada, S[107] em `planta_cap2.py`, girada para o sul (`Room(107, 'S', 88, -3)`), a -14, o canto sudeste do salão de
  pesos. Entra-se pela parede norte, em x 88, vindo da porta da s6 por um corredor em Z de 12 m; sai-se pela parede sul, em x 88, para a s8. A
  caixa é a da estimativa (16 × 16 m, teto a 4,4 m). **O furo da face 4** fica em (84, 4) no plano, o local (4, -7): à direita de quem entra, no
  meio da sala, com a poça e o chão molhado embaixo (`narrowHole`, `Room.skyHoles`). No mundo, `__mdd.skyHoles()` dá (74,55; -105,95), que é
  (84, 4) no plano; `--checar` não acusa nada e o quadrado continua exato (lados 32,000 m, ângulos 90,000°).
- **A geometria, os braseiros e as frases** ficam num bloco `const SALA = {...}; // fim da SALA` no topo da sala, em JSON puro, que o
  verificador LÊ do arquivo.

**A 3ª rodada da ficha (o que não cabia no motor):**
- **A balança do capítulo (`makeScale`) não recebe o que cai de cima.** Os pratos dela pendem de quatro varas que se juntam 72 cm acima, sob a
  ponta do travessão: um braseiro que caísse ali passaria pelo cabide. E as massas dela são as pedras presas no prato, fixas desde a montagem. A
  regra é a mesma (o mais pesado desce, IGUAL volta ao meio, ferrolho, MAIS e MENOS no avental, IGUAL na cartela), mas a sala pede a **balança de
  pratos por cima** (Roberval): os travessões embaixo, as bacias sempre na horizontal e nada por cima delas. Fica num módulo meu
  (`pesoRoberval.ts`, `makeRoberval`), sem tocar em `makeScale`; a sala diz o que está em cada prato (`load`) e o dado de Peso pesa 2 sozinho.
- **«ACENDER UM» era ambíguo.** Na s5 e na s6 (e no Fio, no cap. 1) «ACENDER N» é a quantidade. Lido assim («um braseiro aceso»), o boato é
  sempre falso e a sala aceitava três conjuntos. O boato virou «**ACENDER BRASEIRO UM**»: o número depois da coisa é nome, e a porta, na mesma
  sala, diz «ACENDER TRÊS BRASEIRO», com o número antes, a quantidade (um par mínimo). **[narrador]** confere a forma.
- **A conta da porta tem dente.** «ACENDER TRÊS BRASEIRO» ganhou três soquetes, como a Lousa de Pedra: a 3ª ignição esfria os outros. Sem a conta,
  a balança e a lei deixariam quatro conjuntos.
- **O que se lê de onde.** O número numa plaqueta quadrada lia como a face de um dado (a lição da pedra da s5); o número agora são os pontos
  talhados no corpo da cesta, com cal. As cestas cresceram (pequena 34 cm, a GRANDE 56 cm) e as bacias também (raio 84 cm).
- **A chama na areia abaixa.** Acesa e pendurada, a chama é a de um braseiro; caída, ela abaixa (a areia abafa a cesta): alta, a do GRANDE tapava
  justo «TRÊS E GRANDE» na moldura durante a conta.
- **A mira de Fogo escolhe o braseiro mais perto da mira**, não o mais perto do olho: com a folga do raio, a mira no CINCO pegava o GRANDE.

**A balança** (`makeRoberval`): plinto e poste de pedra; a cartela com «IGUAL CONFIRMADO» no alto do poste (é o fiel: IGUAL acende com as bacias
paradas no meio, CONFIRMADO só quando a Casa aceita); dois travessões (um par de barras de ferro na frente e atrás do poste) e as colunas que sobem
até o pé de cada bacia; as bacias de ferro com areia (a mira do posicionar pousa nela; o dado encaixa na metade da frente, `sockets`); o avental
com MAIS e MENOS anda com a bacia; batentes de pedra embaixo das colunas (curso de 15 cm); o ferrolho corre para a esquerda no julgamento. Durante
o julgamento o dado fica congelado na conta (`dieFrozen`): o veredito é o que a Casa pesou no pouso.

**Os braseiros pendurados:** cestas de ferro com brasas, a travessa e a corda que desce do teto até a boca; o nome (os pontos, ou o glifo GRANDE)
talhado no corpo, de frente para a moldura; a luz de cada um anda com ele. O dado de Fogo a menos de r + 15 cm da cesta a acende (só a mirada,
quando a mira estava nela); a corda escurece e solta 0,8 s depois de o dado voltar à mão; a queda com g 14; na areia, `weightDown`, e ela
acompanha a bacia.

**O julgamento** (fases `livre`, `pesa`, `conta`, `certo`, `erro`): três caídos e o dado de Peso parado numa bacia por 0,6 s → o ferrolho corre
(`pesa`, ~1,4 s até assentar) → pendeu: MAIS e MENOS, «A Casa não aceitou», 2,4 s, o escuro → no meio: IGUAL acende, os boatos verdadeiros acendem
um a cada 0,75 s (`conta`) → um só: CONFIRMADO, a lei, a frase da porta e as lâmpadas da porta; senão o UM da lei pulsa, o erro, o escuro. No
escuro a Casa repõe tudo (`resetAll`) e o dado volta à mão.

**O lugar de leitura** (2 m na frente da balança): de lá se leem os seis nomes (8,6 px no celular no mais longe), a moldura inteira (9,9 px), o
Fogo alcança os seis braseiros (2,9 m na horizontal; o limite é 3,4) e o posicionar alcança as duas bacias (1,8 m). A linha do olho até a moldura
passa por cima da cartela e das chamas baixas na areia (6 cm de folga) e por baixo dos braseiros pendurados (8 cm). Quem não passa entre a
balança e a moldura: um bloco só.

**A prova** (`verify_c2_balanca_acesa.mjs`, OK): uma resposta entre 40; só a balança deixa seis (todos com o GRANDE e o dado na esquerda); sem a
balança, nove; cada boato, a lei e a conta da porta são necessários; «boato é mentira» deixa dois, «boato é verdade» contradiz; o dado pesando 1
ou 3, o GRANDE contando 1 e o número do aro como peso falham; **o E**: o relevo velho deixava duas leituras (os dois acesos; o mesmo estado), o
refeito deixa uma; «mesmo estado» deixa dois (o certo e DOIS + CINCO + GRANDE), OU contradiz, «só um dos dois» erra à vista; o UM como quantidade
deixa três (por isso «ACENDER BRASEIRO UM»); a geometria (as cestas cabem nas bacias com o dado na frente, alcance, leitura, o furo a 2,9 m ou
mais de tudo o que é puzzle); o custo (ao acaso ~6 min; quem entende só a balança, 3,5 tentativas na média e a resposta é a última na ordem de
quem testa sem ler; quem lê tudo, 1).

**Conferida no jogo** (enigmista, 30/11, PC e celular): a solução mirando de verdade; TRÊS + CINCO + GRANDE com o dado na direita (pende: MAIS e
MENOS); DOIS + CINCO + GRANDE (no meio, nenhum boato, o UM da lei pulsa); UM + QUATRO + GRANDE (no meio, acendem os dois boatos do UM); o escuro
repondo os braseiros e o dado voltando à mão. `verify_colisao --sala 32` sem buracos, também resolvida (o passador do ferrolho ganhou caixa).

**Para os outros:**
- **[cenógrafo]**
  - a arte inteira (hoje é o funcional legível, tema `umida`);
  - a balança de pratos por cima: legível como balança de longe (hoje os travessões ficam baixos e escuros, e o curso de 15 cm se nota mais pelos
    aventais); um fiel de verdade, se couber, sem tapar a cartela;
  - as cestas: ler «braseiro» e não «panela»; a corda entrando na boca (é o que diz «aceso, cai»); o GRANDE visivelmente o dobro;
  - a moldura: um divisor talhado entre as duas colunas de boatos (de longe, os dois boatos de uma linha quase se emendam);
  - o furo e a poça à direita, longe da balança; a porta com a frase à direita do arco;
  - a folha **p21** (segredo da ficha), num canto longe da balança, quando a página existir.
- **[narrador]**
  - o nome nos três idiomas (proposta: `'A Balança Acesa': T('A Balança Acesa', 'The Lit Scale', 'La Balanza Encendida')` em `roomnames.ts`);
  - o subtítulo provisório «O que se acende, pesa.» (nos três idiomas);
  - a forma dos boatos, em especial «ACENDER BRASEIRO UM» (o porquê acima) e se «a E b», sem verbo, lê como «os dois acesos»;
  - o título dos autos;
  - a legenda do erro (hoje a da Lousa) e a de «Leve demais / Só o dado pesado pesa no prato.».

### 132.1 A Balança Acesa: a arte e a leitura (cenógrafo)

Só aparência, leitura, colisão e o desenho por quadro. Não mudaram: o bloco `SALA` (posições, massas, alturas, tamanhos, a moldura, o lugar de
leitura, os tempos), a mira de Fogo, a queda, a chama baixa na areia, o julgamento, o `holdsDie` nem as regras de `pesoRoberval.ts`. Depois da
mudança, `verify_c2_balanca_acesa` e os outros verificadores passaram; a sala foi resolvida no navegador mirando de verdade (TRÊS, CINCO e GRANDE,
o dado na esquerda) e o erro conferido no PC e no celular deitado (o dado na direita: pende, «A balança pendeu.», o escuro repõe tudo e o dado
volta à mão). `verify_colisao --sala 32` deu zero buracos, também com `--resolvidas`.

**O lugar.** É a casa da pesagem: onde a Casa pesava o fogo.
- **A verga:** cinco vigas retas de pedra lavrada de parede a parede, sobre mísulas (a da parede da porta sem mísula). A mais larga, a **viga da
  balança**, passa em cima da linha dos braseiros e segura a **régua de ferro** aparafusada embaixo dela; cada corda desce de uma bucha com argola.
  Nas duas faces da viga, em cima de cada braseiro, a fuligem de quem acendeu antes. A viga perto do furo rachou (a água que entra por ele) e levou o
  estribo.
- **O teto que se vê subiu para 5 m** (`RV`, como nas Gangorras): as vigas ficam entre 4,4 e 5 m. O dado continua batendo no teto de sempre
  (4,4 m); o furo desce do teto novo (o facho e a luz dele subiram 60 cm; o lugar no plano é o mesmo). As mísulas descem até 3,9 m e têm caixa.
- **A laje da pesagem:** a balança e a estela assentam numa laje de pedra lavrada, seca e mais clara (o fogo cai ali), com a guia em volta. A frente
  dela é o pé de quem lê: o lugar de leitura fica na borda, e o caminho gasto da entrada leva até lá. Na laje, a areia que pulou das bacias (os
  braseiros caíram ali muitas vezes).
- **A estela:** a moldura ganhou um pé de pedra lavrada e dois contrafortes nas costas.
- **O furo e a água:** o limo nasce só na luz dele, em volta da poça; a água corre para um ralo de ferro no chão (pisa-se por cima). A luz fria
  continua à direita e chega à moldura e à frase da porta só de raspão, como antes.
- **Quem passou:** no canto da entrada à esquerda, a vela e a contagem riscada de alguém (`traces`) e, num gancho, o rolo de corda de reserva da
  Casa (é com ela que a Casa refaz as cordas no escuro).

**A balança** (`pesoRoberval.ts`, vale também para a s10):
- **O fiel:** uma agulha de ferro (uma lâmina chata, 7 cm no pé e 1,5 na ponta) sobe do eixo do travessão de cima, atrás do poste, e gira com ele;
  passa dentro de um **garfo** fixo (duas hastes e um arco por cima, com o risco do meio). No meio, a agulha fica no risco; pendendo, encosta numa
  haste. Tudo atrás da cartela, que fica livre. O alto do garfo (1,43 m) passa 10 cm abaixo da linha do olho até a moldura e cai no meio dela, na
  altura do divisor, onde não há escrita. Com uma travessa reta, o garfo lia como um banquinho: o arco resolveu.
- **Os travessões** viraram ferro escuro com a **borda clara** por cima (o vocabulário do capítulo, §127.1): de longe, as duas linhas claras mostram
  o paralelogramo pendendo.
- Um degrau largo embaixo do plinto (a balança assenta numa laje própria) e a sombra de contato.

**Os braseiros pendurados:**
- **O braseiro, não a panela:** uma bacia de ferro escuro com o lábio aberto, três tiras de ferro claro que são as pernas (com o pé dobrado para fora)
  e sobem pelo corpo, e, acima da boca, **três correntinhas** que se juntam numa argola. A corda passa pela argola e desce pela boca até a travessa
  nas brasas (é o que diz «aceso, cai»). Uma panela pende de uma alça só; o braseiro, de três. Com hastes lisas no lugar das correntinhas, as três
  acesas desenhavam um triângulo, o glifo ACENDER: saíram.
- **O nome** continua onde estava, legível (nenhuma tira passa na frente dele: ficam a ±62° e atrás). Nada desce abaixo do pé (a linha do olho até a
  lei passa 8 cm embaixo dele) e, caído na bacia, o GRANDE fica com a argola a 1,45 m, abaixo da chama baixa e da linha até a moldura.
- **A corda** é de cânhamo cinza-palha: a de antes caía no vermelho da paleta e lia como sangue. O clarão da mira e a corda queimando são os mesmos.

**A moldura:** uma **nervura vertical** de pedra clara (5 cm, saindo 7 cm da face) no meio do vão entre as duas colunas de boatos, das linhas até
logo abaixo da lei. O lugar sai das próprias escritas (o losango de abertura da coluna da direita conta). Só na vertical e sem tocar a borda nem a
lei: uma linha que fechasse uma caixa em volta de uma coluna leria como moldura talhada, a marca de CONFIRMADO. Rasa e da mesma pedra, ela sumia no
pixel; com pontas largas, lia como um «I».

**A folha p21:** um nicho de pedra lavrada na parede leste, no canto da entrada à direita (o mais longe da balança), a 1,1 m; a folha aparece só se a
página tiver corpo (`HER_PAGES`) e vai para o caderno com `diary.addPage('p21')`, como a p20 da s4. O chão na frente do nicho ficou livre para as
duas placas da ficha.

**O desenho por quadro:** cada braseiro anda com três desenhos (a bacia, o ferro e as brasas) além do nome, da chama e da corda; cada travessão,
com dois. Tudo o que é parado vai para o lote da sala. Os objetos de desenho da sala foram de 184 para 180 (215 para 211 com a sala resolvida),
mesmo com a verga, a laje, o fiel, o nicho e o canto.

**O que fica para decidir:**
- **O segredo da p21 ainda não tem o mecanismo da ficha** (§3.5 de `docs/cap2/puzzles.md`: o nicho fechado, as duas placas, o dado de pedra numa
  delas, o dado de Peso na outra abre o nicho). Hoje o nicho fica aberto com a folha à vista, e o texto dela («Pus o meu do lado») conta um gesto
  que o jogador não fez. O mecanismo é regra de segredo: fica para o **[enigmista]**; o lugar está pronto.
- Apagados e vistos de baixo, os braseiros ainda são massas escuras: a forma de braseiro aparece de lado e, sem dúvida, aceso e caído.

## 133. A sala 8 do capítulo 2: As Pontes Levadiças, de que lado se tira o peso (`?cap2=1`)

**A sala** (`src/scene/rooms/c2levadicas.ts`; ficha s8 da 3ª rodada em `docs/cap2/puzzles.md`; nível 6; `tools/verify_c2_levadicas.mjs`; a solução no
`PUZZLES.md`, Sala 33). Três pontes levadiças na corrente da roda (`makeRoda`, a regra do Contrapeso, §128), cada uma um lance mais alta: o Fogo tira
peso de um lado de uma ponte, o Peso segura a que não fica sozinha, e um dado só obriga a voltar à entrada.
- **Onde fica:** na planta aprovada, S[108] em `planta_cap2.py`, girada para o sul (`Room(108, 'S', 88, 17)`), a caixa da estimativa (14 × 26 m),
  por baixo da Chama Curta. Entra-se pela parede norte em x 88, vindo da porta da s7 por um corredor reto de 4 m (-14); sai-se pela parede sul em
  x 88, a -8 (`exitDy` 6), para o 8b, que ainda não existe. Os poços descem a -18,5; o teto fica a -4,5. Sem furo. `--checar` não acusa nada e o
  quadrado da face 4 continua exato.
- **A geometria, as massas e as cordas** ficam num bloco `const SALA = {...}; // fim da SALA` no topo da sala, em JSON puro, que o verificador LÊ.

**A 3ª rodada da ficha (o que não cabia):**
- **A subida.** A planta pede 6 m de subida em 26 m; «dois níveis» não cabia. Três lances: a entrada a 0, a ilha 1 de 0 a 2, a ilha 2 de 2 a 4, o
  patamar de 4 a 6, cada ilha com uma escada de degraus de 0,2 × 0,25 m de parede a parede. Cada ponte, em cima, fica rente aos dois lados do poço
  dela (X a 0, Y a 2, Z a 4): nenhum poço se atravessa caindo ou correndo.
- **A pedra que se queima pende de um braço de ferro, para fora da peça**, e cai no fundo do poço (que não é peça de corrente): dentro do cesto,
  ela cairia no cesto e continuaria pesando; embaixo do meio do cesto, o próprio cesto escondia a corda do arco do Fogo.
- **A corda ry** sai da face esquerda da laje Y (vista do alto da ilha 1, ao lado da ponte); por baixo da laje no fundo do poço, ela não se via.
- **O cesto Y virou o do X** (um PEQUENO preso e um pendurado, ry2): a pergunta da ilha 1 é «de que lado se tira o peso»; ry2 (o contrapeso)
  deixa 3 × 1, e com o dado 3 × 3: a ponte nem sobe. rx e ry2 são a mesma isca.
- **O cesto Z fica num nicho no canto da entrada**, à direita (atrás de quem entra), e a corrente dele corre pelo teto desde a laje Z (três polias):
  é ela que, da ilha 2, manda voltar.
- **A caixa de mira de cada cesto** (invisível, com soquete, anda com ele; a mesma da C7): a borda vazada barrava a mira do posicionar e o dado
  parava em cima dela. O que descansa no cesto (no fundo, no PEQUENO preso ou na borda) pesa nele.

**As peças:** a laje (pedra aferida de 0,6 m, as cintas e a orelha da corrente na face direita), o cesto (ferro vazado com o PEQUENO preso na
metade de dentro e as correntinhas até o olhal) e as pedras penduradas (o PEQUENO com a cinta e o olhal, numa corda que o Fogo queima) são grupos
que andam com a roda; as caixas do dado e os retângulos andam junto. As rodas X e Y ficam por cima de cada poço, entre a laje e o cesto, com a
cartela do IGUAL na frente do cubo, de frente para quem chega; acende quando a roda segura (`held`). A Z tem três polias (em cima da laje, no canto
do teto da entrada, em cima do nicho).

**O Fogo nas cordas** (como na Lousa de Pedra): a mira de Fogo realça a corda sob a mira (o raio passa a menos de 20 cm dela, na altura dela) e o
arremesso vai até ela; o dado de Fogo que encosta na corda **ou na ponta do ferro de onde ela pende** a acende (a zona e o porquê no §133.2); ela
solta 0,8 s depois da cena do dado queimando; a pedra cai com g 14 e bate no fundo (`weightDown`). Deste quadro em diante ela não pesa na
corrente: a ponte responde na hora.

**Cair num poço** (o pé 0,6 m abaixo do nível da ponte dele, no fundo, num cesto, ou indo junto com uma laje que desce), só com o jogador nesta
sala (`ctx.here()`, §133.2): `ctx.blackout(2,5)`, a Casa repõe tudo (as pedras nas cordas, as três pontes no fundo) e `ctx.toEntrance()`. É também
a saída de uma sala morta (rx ou ry2 queimada).

**A prova** (`verify_c2_levadicas.mjs`, OK, ~1,5 min): o alcance real (posicionar a 3,2 m; o arremesso de Peso simulado; o Fogo pelo mesmo
arremesso do motor, §133.2), a grade de 10 cm do jogador com as quedas com embalo, e os 156 estados. Uma saída só (8 ações com o
dado); toda saída queima exatamente ry; rx e ry2 matam a sala; dos 8 conjuntos de cordas só {ry} sai; sem voltar à entrada, sem saída; as pistas
são necessárias (a pedra da laje Y, a do cesto X, o nicho, a Z que pende); o custo (um por um, ~3000 ações; quem só chuta as cordas, 4,5
tentativas; quem lê, 1).

**Para os outros:**
- **[cenógrafo]**
  - a arte inteira (hoje é o funcional legível, tema `umida`, onze tochas);
  - a subida: os três lances como uma escadaria de pontes, cada uma mais alta (o patamar e a porta lá em cima, à vista da entrada);
  - o braço da ry e a pedra pendurada do lado da laje Y, legíveis do alto da ilha 1 («esta pedra é da ponte»), e os braços do contrapeso do outro
    lado («esta é do cesto»);
  - a corrente da Z correndo pelo teto até o nicho (é a pista da volta: hoje é a corrente de elos, fina, a 8,7 m);
  - o nicho no canto da entrada: um lugar, não um buraco no chão;
  - a luz no fundo dos poços (as pedras caídas lá embaixo, à vista).
- **[narrador]**
  - o nome nos três idiomas (proposta: `'As Pontes Levadiças': T('As Pontes Levadiças', 'The Drawbridges', 'Los Puentes Levadizos')` em
    `roomnames.ts`);
  - o subtítulo provisório «Cada ponte tem o seu peso.» (nos três idiomas);
  - o título dos autos.

### 133.1 As Pontes Levadiças: a arte e a leitura (cenógrafo)

Só aparência, leitura, colisão e o desenho por quadro. Não mudaram: o bloco `SALA` (alturas, lances de 2 m, degraus de 0,2 m, pontes, massas,
cordas, cestos, polias, nicho, placa), as caixas de mira dos cestos, `floorAt`, o `groundY`, a queda no poço, a mira de Fogo nas cordas, os tempos
nem a regra da roda. Depois da mudança, `verify_c2_levadicas` e os outros verificadores passaram; `verify_colisao --sala 33` deu zero buracos,
também com `--resolvidas`; a sala foi resolvida no navegador (os nove passos, a porta abre) e o erro conferido (rx queimada: a X cai quando o dado
sai; depois, cair no poço X: o escuro, a volta à entrada, a rx de volta na corda).

**O lugar.** É a casa das pontes: a Casa ergue e baixa as travessias de um andar a outro pela corrente, e cada poço tem a sua máquina em cima.
- **A verga:** uma viga de pedra lavrada atravessa a sala em cima de cada poço, a 8,9 m, sobre mísulas (as rodas X e Y e a polia da Z pendem
  dela), e uma no canto da entrada, onde ficam as polias do nicho. A do poço Y rachou e levou o estribo. Os garfos das rodas ficaram chapas
  largas com travessas. Tudo acima da corrente da Z (8,7 m) e de onde o Fogo chega de uma ilha (~8,4 m); as mísulas têm caixa.
- **As beiras:** nos dois lados de cada poço, uma faixa de pedra lavrada mais clara no chão (35 cm) e o lábio que sai 6 cm na parede do poço (só
  fora do caminho da laje, |x| > 1,45). De longe, cada fosso é uma faixa escura entre duas linhas claras.
- **O fundo:** embaixo de cada uma das três pedras penduradas, a laje do fundo rachada em estrela e lascada (as três iguais: nada diz qual corda);
  a água do capítulo (chão encharcado, duas poças embaixo das gotas do som, a linha da umidade no pé das paredes, três escorridos do teto).
- **Quem passou:** a vela e a contagem riscada no canto da entrada à esquerda (`traces`); o chão gasto da entrada à ponte X, em cada ilha do pé
  da ponte ao pé da escada e do alto dela à ponte seguinte, e no patamar até a placa.
- **A corda** passou a ser o cânhamo cinza-palha da Balança Acesa (a de antes caía no vermelho da paleta).

**A luz** (onze tochas viraram seis tochas e seis lampiões, cada um com motivo):
- **Um lampião em cima de cada poço**, na parede da esquerda, 1,3 m acima da beira: da entrada, três pontos de luz que sobem em fila, um por
  travessia. As tochas das ilhas ficaram na parede da direita, entre as rodas; nenhuma tocha sobre um poço.
- **A porta, lá no alto:** as duas tochas do patamar saíram das paredes dos lados e ficaram na parede da porta, uma de cada lado do arco (a 2 m
  da frase). Da entrada, a porta é o arco escuro entre as duas chamas, no fim da escadaria.
- **O fundo do poço Y:** dois lampiões embaixo da beira da ilha 1, um de cada lado, virados para o fundo. Do alto da ilha 1 eles não se veem,
  mas acendem a face das pedras penduradas virada para quem olha de cima. Na parede de lá, a luz batia nas costas da ry e ela continuava escura.
  A ry e a ry2 recebem a mesma luz: nenhuma das duas é «a certa» pela luz.
- **A pedra aferida tem um fundo de luz própria, fraco** (`PALE.emissive`): vistas de cima, na sombra do braço, as pedras sumiam no preto. Vale
  para todas as peças claras, para nenhuma pedra ler mais que a outra.

**De quem é cada braço:**
- **O da ry é da ponte:** uma cinta de ferro claro abraça a laje no meio (a face da orelha, o fundo e a face do braço) e continua para fora como o
  braço, com a mão-francesa por baixo (até o meio do braço) e o olhal na ponta. É o ferro das cintas da laje, em cima da pedra clara.
- **Os da rx e da ry2 são do cesto:** o ferro escuro das varas do cesto, com a vara do aro mais grossa ali e o esquadro que desce do aro até a
  ponta do braço: cesto e braço são uma peça só.

**A corrente da Z, a pista da volta:**
- os elos são maiores (21 cm) e o ferro um pouco mais claro;
- ela corre embaixo da **viga-guia**, uma viga longa no teto, em z, de cima do poço Z até a viga da entrada (uma linha no teto que leva de volta);
- passa por cima de cinco **roletes** pendurados na viga-guia, que giram com ela;
- o caminho e o comprimento são os mesmos.

**O nicho do cesto Z (um lugar, não um buraco):**
- as duas paredes do poço do contrapeso, forradas de pedra lavrada até 3,2 m, com uma cornija de duas fiadas em cima;
- os trilhos de ferro do cesto, chumbados na parede leste;
- a cantoneira de ferro na beira da mureta;
- na frente, uma laje lavrada mais clara e gasta, onde se para para pôr o dado;
- em cima, o lampião, no fim da corrente: quem se vira na entrada, ou olha para trás de uma ilha, vê a corrente descer até uma luz.

  Nada fica entre a entrada e o cesto.

**O subtítulo:** «A porta, lá no alto.» (a alternativa do narrador). Da entrada, a 1ª travessia lê como fosso, e as rodas X e Y e os três
lampiões em fila sugerem as outras duas. Mas os poços Y e Z ficam escondidos atrás do alto de cada ilha, e a polia da Z fica de lado para quem
entra. Por isso «Três fossos até a porta.» não se lê ali.

**O desenho por quadro:** tudo o que é parado vai para o lote da sala (`Batch`) e para o `kit.bake` (que a sala não chamava: agora as tochas têm
fumaça e as sombras de contato se juntam). Os lampiões são três desenhos cada (a gaiola, o vidro, a chama), e os roletes um cada. Nos quadros
inteiros, no PC: na entrada, de 240 para 276 desenhos; no alto da ilha 1, de 220 para 241; no patamar olhando de volta, de 337 para 383. Os
triângulos caíram (de 81,9 mil para 73,7 mil na entrada).

**O que fica para decidir:**
- **[enigmista] O Fogo na ry, arremessado, quase não pega no navegador.** O braço fica em cima da corda: de cima, o dado bate no braço (ou na beira
  da laje) antes de entrar na janela da queima (`ropeHit`: a menos de 24 cm da corda e abaixo de `top + 0,1`). Com o arquivo de antes da arte,
  27 arremessos de nove lugares da ilha 1 e da ilha 2, mirando três alturas da corda, não queimaram nenhuma vez; com a arte final, também
  nenhuma (numa versão intermediária, com a mão-francesa até a ponta do braço, duas).

  A prova no navegador usou o gancho `__levadicas.burn('ry')` nesse passo. O verificador modela o arco com as peças como caixas e acha
  caminho; o jogo, não.

  Ideias (regra, não arte):
  - o dado que toca o braço queimar a corda;
  - a janela de altura chegar até o braço;
  - o braço ficar fora da colisão do dado.
- **[enigmista] A s9 (`c2elevador.ts`) confere a queda mesmo com o jogador na s8** (salas vizinhas também rodam `update`). Com os pés da s8
  abaixo do `standY` dela, ela chama `ctx.blackout` e a s8 fica no escuro o tempo todo (`__mdd.darkLevel()` = 1). As capturas da arte foram
  feitas desligando a queda da s9 só no navegador do teste. A s8 só confere a queda dentro da caixa dela (`floorAt` devolve «fora»).
- Do alto da ilha 1, a ry é uma pedra de 30 cm a 6 m, ao lado da laje clara: ficou legível, mas pequena.

### 133.2 O Fogo na corda, as quedas nas salas vizinhas e o pensamento da sala sem saída (enigmista)

Resposta aos dois pontos «[enigmista]» do §133.1.

**Por que a ry não queimava.** O dado tem 22 cm de raio; a zona antiga era o eixo da corda a menos de 24 cm, do alto da corda + 10 cm até a pedra.
O braço de ferro (a caixa dele, 12 cm de largura) fica bem em cima da corda. O dado que vem de uma ilha desce num arco íngreme e encosta no braço
quando ainda está a ~28 cm do eixo: o braço o empurra de volta antes de ele entrar na zona. Dois agravantes:
- a conta era feita uma vez por QUADRO, no `update`. Com a conta emulada a 60 quadros no navegador, a ry queimava de 4 em 8 lugares da beira, e
  só mirando a parte de baixo da corda (a 70% do comprimento; a 10, 30 e 50%, nunca), onde o dado passa por baixo do braço. A 4 quadros por
  segundo (o navegador dos testes), nunca;
- o verificador voava o dado só entre as caixas da laje e do cesto (sem o braço, a pedra, as beiras e o raio do dado nas paredes da ilha), sem a
  mão do motor, sem a ajuda de mira e sem quique. Por isso ele achava caminho e o jogo não.

**A regra agora** (`c2levadicas.ts`, `ropeHit`, `ironTop`; o bloco `SALA` ganhou `"queima": { "folga": 0.1, "braco": 0.3 }`):
- **o dado de Fogo queima a corda quando encosta nela ou no ferro de onde ela pende.** A zona é um cilindro em volta do eixo da corda, de raio
  R + folga (32 cm). Vai do pé da pedra − 0,3 até o alto do ferro + R + 3 cm. O ferro é a ponta do braço, no lado da laje; no cesto, é o esquadro
  em cima da ponta;
- **a conta é feita a cada passo da física** (120 por segundo), em `clampDie`, que o motor chama em todo passo antes de a caixa empurrar o dado;
  o `update` do quadro usa o toque anotado. Não depende mais dos quadros por segundo (o celular a 30 quadros queima igual);
- ficam como estavam: a mira de Fogo (`fireAim`), a ajuda de mira (`fireNear`), a trava «só a corda mirada queima» (`lock`) e um toque por
  arremesso (`shotGate`);
- **o que não muda na leitura:** o dado dentro de um cesto fica a mais de 32 cm da corda do braço (não queima nada); o dado parado em cima de uma
  laje fica acima da zona.

Escolhi esta das quatro ideias do cenógrafo porque é a mais física: encostar o fogo no nó, onde a corda está amarrada, queima a corda. Ela não
muda a arte nem a colisão, e não esconde a corda (tirar o braço da colisão deixaria o dado atravessar o ferro, à vista). Não muda nenhuma dedução:
a corda certa continua sendo uma só, e a zona maior só tira o erro de execução que parecia erro de ideia.

**O verificador agora faz o arremesso do motor** (`voaFogo`):
- a mão: 0,6 m à frente do olho, na direção da mira, 0,3 m à direita e 0,26 m abaixo do olho; se ela cai dentro de uma caixa, o dado sai do último
  ponto livre entre o olho e ela;
- o arco baixo da mira de Fogo até um ponto da corda, em cinco alturas;
- o voo em passos de 1/120 s, com a ajuda de mira (0,5 m, a do PC);
- as caixas paradas: as ilhas, os degraus, as beiras, as rodas e as cartelas, os lampiões. As que andam com o mecanismo: a laje, o cesto e o
  PEQUENO preso, os braços, o esquadro, a mão-francesa, as pedras penduradas, as correntes. O quique é o de `collideBox`, com e = 0,5;
- a mesma zona de queima, a cada passo.

Ele conta de quantas células de 10 cm o Fogo queima cada corda (no começo, as três lajes no fundo): rx, 714 da entrada e 1200 da ilha 1; ry, 588
da ilha 1 e 584 da ilha 2, nenhuma da entrada; ry2, 1374 e 1200. Com a zona velha, no melhor caso (a 60 quadros), a ry saía de 392 células. Esse
número é aproximado: no jogo, a ajuda de mira é aplicada uma vez por quadro, e a 4 quadros ela dá um tranco de 0,25 s. A solução, a unicidade e as
iscas não mudaram (8 ações, 156 estados, só {ry} sai). O verificador leva ~1,5 min.

**Conferido no navegador com arremessos de verdade** (`act()` com a mira de Fogo, sem o gancho `__levadicas.burn`), numa cópia do jogo com um
servidor próprio (a s9 em obras quebrava o servidor comum):
- ry, regra nova: queimou de 8 em 8 lugares da beira da ilha 1 e do pé da ilha 2;
- o cruzamento com a previsão do verificador, na beira da ilha 1 e no pé da ilha 2: dos 6 lugares que ele diz que queimam, 5 queimaram. O que
  destoa (x 2,45, na beira da ilha 1) fica na borda da região prevista. Dos 5 que ele diz que não, nenhum queimou;
- rx e ry2: 6 em 6 iguais à previsão. A ry2 queima da beira da ilha 1 em frente a ela (x 4,8), não de x 2,5 nem do pé da ilha 2; a rx queima da
  entrada em frente a ela (x 4,8), não de x 3,5 nem de 1,5. As duas pendem por fora do cesto, e o cesto tapa o arco de quem está ao lado.

**A mesma regra na s9** (`c2elevador.ts`, por cima da arte do cenógrafo; o bloco `SALA` ganhou `"queima":{"folga":0.1}`):
- **o defeito era o mesmo:** com a arte, o braço do cesto fica bem em cima das cordas k1 e k2. O cenógrafo não queimou nenhuma (0 em 14
  arremessos de 7 lugares da borda do poço; 0 em 6 posicionando);
- **a regra:** a zona vai até o alto do braço + R (a caixa do braço, `cestoY − 0,02`), com raio R + folga, e o toque é anotado em `clampDie`, como
  na s8;
- **posicionar não alcança as cordas:** da beira, a ponta do braço fica a ~3,35 m do olho, e o posicionar vai até 3,2. As cordas se queimam
  arremessando, como sempre foi na ficha;
- **o verificador** (`verify_c2_elevador.mjs`, `voaFogo9`) faz o arremesso do motor da beira do poço. Conta as caixas do chão e da borda, da
  escada e do parapeito, dos lampiões do poço, do cesto, dos braços e das pedras. Resultado: k1 de 33 em 40 lugares (rente à beira e a 30 cm), k2
  de 24 em 40 e de todos os 20 rente à beira; com a zona velha, 0 e 5. Mais para trás, a borda tapa o arco (a corda fica só 70 cm além dela,
  1,7 m abaixo): olhar para dentro do poço é chegar à beira;
- **no navegador, com arremessos de verdade:** k1 e k2 queimaram de 3 em 3 lugares rente à beira (x −1,6, −0,6 e 0,3). Do lugar a 1 m da beira,
  nada, como o verificador prevê;
- **a caixa da manivela** (as duas, a do patamar e a do alto) cobre agora o disco, o braço e o punho girando: x ± 0,38, y de +0,76 a +1,54 e,
  para a frente, até a ponta do punho (`MAN_Z + 0,37`). A de antes deixava ~8 cm do punho de fora;
- a queda da s9 pergunta também `ctx.here()`, além do teste `inside`.

**As quedas nas salas vizinhas** (as vizinhas também rodam o `update`, com o jogador nas coordenadas delas):
- **`ctx.here()`** (novo em `Ctx`): o jogador está nesta sala (no chão dela ou no corredor da porta dela, o `curRoom` do motor);
- **toda queda pergunta isso antes:** a s8 (`c2levadicas`), o Contrapeso (`c2contrapeso`: quem descia a rampa da Casa das Máquinas caía no escuro
  dele) e a Ponte de Frases (`chapter1c`: `feet < -1` em qualquer lugar, sem teste de caixa). A Gaiola (`c2elevador`) tinha o teste `inside` e
  ganhou também `ctx.here()`;
- as outras salas que chamam o escuro o chamam por um julgamento do dado dentro delas (a Balança, os Pratos, a Lousa de Pedra, as Gangorras, a
  Balança Acesa, as salas de fogo, a Antecâmara), não por onde o jogador está;
- **a proteção geral no motor** é só um aviso: em desenvolvimento, `ctx.blackout` pedido por uma sala que não é a atual escreve
  `[escuro] <sala> pediu o escuro com o jogador em <sala>` no console. Ignorar o escuro de outra sala seria perigoso: o `onDark` de muitas salas
  repõe o puzzle e solta o `falling`; sem ele, a sala ficaria presa (o jogador cairia no poço e ficaria lá, sem escuro). Chamar o `onDark` sem
  escuro também: a sala vizinha se reporia sozinha a cada quadro, com o jogador longe. A auditoria abaixo usa esse aviso;
- **auditoria no navegador:** o jogador posto numa grade de pontos (de 1,5 a 2 m) em cada sala vizinha de uma sala com queda: a Balança Acesa,
  a s9, a s8, os Quatro Pratos, a Casa das Máquinas, o Contrapeso, a Ponte de Madeira, a Galeria e a Ponte de Frases. Nenhum aviso `[escuro]`.
  Os dois controles, tirando a guarda nova do Contrapeso e da Ponte de Frases, também não acusaram nada nessa grade. O teste `'fora'` que o
  Contrapeso já tinha cobre a Casa das Máquinas; a Ponte de Madeira e a Galeria não descem a mais de 1 m abaixo do chão da Ponte de Frases. A
  guarda é preventiva, e o aviso do motor fica para pegar o próximo caso.

**O pensamento da sala sem saída** (texto do narrador): «A pedra ficou lá embaixo. Não volta sozinha.» (`pensarSemSaida`, `semSaida`). O gatilho:
- **o estado:** a pedra de rx ou de ry2 já está no fundo;
- **(a)** a ponte daquela corda (rx → X, ry2 → Y) chega ao fundo depois de ter subido: 1 s depois de parar lá;
- **(b)** com ry2 no fundo, o dado de Peso fica 2 s parado no cesto Y e a Y não sai do lugar desde o pouso (3 × 3);
- **nunca na hora da queima:** uma ponte já parada no fundo quando a corda queima não dispara nada. Se a ponte estava em cima e a queima a derruba,
  o pensamento vem 1 s depois de ela parar, quando a queda já se viu;
- **limites:** uma vez só por sessão; não vem se o jogador já caiu num poço nesta sala, na queda, com outra fala na tela (espera até 5 s; depois
  desiste e espera a próxima vez) nem com a sala resolvida;
- conferido no navegador, com arremessos e posicionamentos de verdade:
  - (a) rx queimada da entrada, sem pensamento na queima; o dado no cesto X, a X sobe; recolhido, a X volta ao fundo, e o pensamento vem 1 s
    (do relógio do jogo) depois de ela parar;
  - (b) ry2 queimada da ilha 1, sem pensamento na queima; o dado no cesto Y, a Y não sai do lugar, e o pensamento vem depois de 2 s;
  - depois de uma queda no poço X, o mesmo caminho de (a) não traz o pensamento.

**«Leve demais» na roda** (`pesoRoda.ts`): o de Fogo ARREMESSADO fica calado, como nas Gangorras, na Lousa de Pedra e na Balança Acesa. Um Fogo
que erra a rx ou a ry2 cai no cesto, e o aviso vinha no meio da queima. Vale para as quatro salas da roda (o Contrapeso, a s8, a Gaiola e a C7).
Nenhuma perde um aviso necessário: o de Fogo POSTO numa peça continua avisando, e a lição «só o dado pesado» já veio na placa da s1, que não
ficou calada.

## 134. A sala 9 do capítulo 2: A Volta à Biblioteca, o elevador; e o segredo da p21 na Balança Acesa (`?cap2=1`)

**A sala** (`src/scene/rooms/c2elevador.ts`; ficha s9 da 3ª rodada em `docs/cap2/puzzles.md`; nível 6; `tools/verify_c2_elevador.mjs`; a solução no
`PUZZLES.md`, Sala 34). O poço do elevador, colado na Biblioteca: a corrente na roda (`makeRoda`, a regra do Contrapeso, §128) leva a gaiola do
térreo ao 2º andar dela; o Fogo tira o peso certo do contrapeso, e o Peso, posto de dentro, leva o jogador junto.
- **Onde fica:** S[109] em `planta_cap2.py`, no lugar do «8b» (o poço que subia da s8), girada para o sul (`Room(109, 'S', 64.5, 49.5, 'R', -8.6)`),
  4 × 15,9 m, a leste das alas do Museu e da Aula (x 62,5 a 66,5; z 47,5 a 63,4). Entra-se embaixo, pela parede norte em x 64,5, a -8, vindo da
  porta da s8 por um corredor em Z de 30 m (por baixo da Balança do capítulo 1 e do Arquivo); sai-se no alto, pela parede oeste em z 58,1, a +7,3
  (`exitDy` 15,3), de frente para a passarela do Átrio. O poço do contrapeso desce a -10,9 (a aba do subsolo); a roda fica a +11,8; o teto a +13,5.
  Sem furo. `--checar` não acusa nada; o quadrado da face 4 continua exato (32,000 m, 90,000°). As imagens da planta foram refeitas.
- **O que mudou na planta:** sai o 8b (119) e a ligação «o poço que sobe → a porta nova»; entra a s9 com o corredor 8→9 e duas ligações
  reservadas (`SPECIAL2`): a do patamar (-1,5) até a porta nova da Biblioteca (`DOOR_BIB`, o mesmo lugar) e a do alto (+7,3) até a passarela do
  Átrio. O `LIFT` (o elevador no canto do fundo do Átrio, «a conferir com o escritório») caía em cima do escritório do Escrivão: o elevador agora é
  a gaiola desta sala. A Biblioteca (`biblioteca.ts`) não mudou.
- **A geometria e as massas** ficam num bloco `const SALA = {...}; // fim da SALA` no topo da sala, em JSON puro, que o verificador LÊ.

**A 3ª rodada da ficha (o que não cabia):**
- **O cesto não fica em cima da gaiola.** A corrente é uma só: o cesto anda o mesmo que a gaiola (8,8 m) e, em cima dela, as duas se cruzariam.
  Ele fica ao lado, na frente da gaiola: 0,7 m acima do piso do patamar com a gaiola ali (de dentro, por cima da grade baixa da frente, o dado se
  põe nele: 1,95 m, o olho 0,4 m acima da borda), e no fundo do poço do contrapeso com a gaiola no alto (é dali, da borda aberta do poço, que se
  queimam as cordas, com a mira de Fogo). Daí as alturas: o patamar a 6,5 do chão de baixo e o alto a 15,3 saem da conta do cesto, e caem no térreo
  e no 2º andar da Biblioteca.
- **A manivela repõe a Casa inteira** (no patamar e no alto, na parede do fundo; E/AGIR, de fora da gaiola, com o dado fora das peças): as pedras
  caídas sobem pelas cordas novas e a gaiola volta lá para cima (1,2 m/s). Só re-pendurar as pedras abria o atalho «queimar qualquer corda,
  manivela, o dado no cesto».
- **A cartela do IGUAL** vai na viga da frente da gaiola, por dentro (a catraca dela), e na roda, de frente para a galeria de cima: acendem com a
  corrente segurando sozinha (`equal` e parada). O erro (queimar o GRANDE) acontece dentro da gaiola, de frente para ela.
- **A porta da gaiola** (o lado da direita) só abre com ela parada no patamar ou no alto: uma grade de duas barras que desce enquanto ela anda, e os
  vãos do patamar e do alto ficam fechados sem ela (retângulos). Quem está dentro vai junto (o `groundY` lê a gaiola; a regra do §128).
- **Cair** no poço do contrapeso (a borda é aberta, como nos poços das Pontes Levadiças) ou de mais de 1,2 m: o escuro e a volta à entrada; nada se
  repõe (área livre).
- **A porta da sala fica aberta:** chegar ao alto é a sala (resolvida quando o jogador pisa a galeria de cima ou chega nela na gaiola).

**A prova** (`verify_c2_elevador.mjs`, OK): todos os estados alcançáveis (o jogador embaixo, no patamar, na gaiola, no alto; a gaiola; as cordas; o
dado): o caminho mais curto é a solução da ficha, e em toda 1ª chegada ao alto a corda queimada desde a última manivela é k2, e só ela; k1, as duas
ou nenhuma não sobem; o dado no cesto de fora manda a gaiola vazia (a lição); a manivela antiga abria atalho e esta não; os dois sentidos depois. A
geometria: o posicionar de dentro da gaiola, por cima das grades; o Fogo nas duas cordas da borda do poço (o arco de `arcTo`); a leitura (as pedras
do cesto da borda; os pesos da gaiola do patamar e, com ela embaixo, da borda; as cartelas); o lugar livre da porta nova; o Museu que pesa nomes (a
regra, um lugar só). O custo: ~33 s por tentativa, sem escuro; chutar uma corda, 1,5 tentativa; o hábito «tirar o grande» erra a 1ª.
**A régua:** a lógica é curta e o erro, barato e claro; o 6 vem do espaço (dois andares, o cesto embaixo e depois ao lado, entrar antes de pôr o
peso) e da 1ª vez que o Fogo tira peso para o Peso usar. É o 6 mais leve do capítulo; fica como a ficha pediu (se o Pedro preferir, é um 5 de hub
entre dois 6: a decisão é dele).

**O segredo da p21 na Balança Acesa** (`rooms/c2balancaacesa.ts`; `verify_c2_balanca_acesa.mjs`, «o segredo da p21»; PUZZLES.md, Sala 32). O nicho
que o cenógrafo pôs no canto da entrada, à direita, agora está **fechado** por uma laje, e na frente dele ficam **duas placas lado a lado** (`makePlate`,
a de sempre), as únicas da sala; na da direita de quem olha o nicho, um **dado de pedra** (o tamanho do dado do jogador, pedra fria, os pontos
talhados, o 2 em cima, sem rosto) que a afunda. O dado de Peso na placa vazia: as duas afundadas e quietas 1 s, a laje desce para dentro do
peitoril (`secret`) e a folha se pega. Aberto, fica aberto; com a folha no caderno, começa aberto. As placas ficam a mais de 4 m dos pratos e do
lugar de leitura, não são prato (o dado nelas não manda a Casa pesar) e o escuro do erro da balança não as toca; `holdsDie` segura o dado de Peso
nelas; `bonus` diz se o nicho abriu. Camada 1 (notar): da entrada, o canto fica a ~70° à direita.

**A s10, para quando chegarmos lá:** «ACENDER TRÊS» e «ACENDER UM» (a lisa e um boato) viram «ACENDER BRASEIRO TRÊS» e «ACENDER BRASEIRO UM» (o
número depois da coisa é nome, `LINGUA.md`), como na s7; anotado na ficha.

**Testado no navegador** (servidor próprio na 5316, sem recarga, desligado no fim; PC 960 × 540 e celular 740 × 360): as cordas queimadas pela mira
de Fogo de verdade; o erro k1 (IGUAL, a gaiola fica); a manivela; a solução (a gaiola leva o jogador de 6,5 a 15,3); a queda no poço; o segredo da
p21 (o dado posicionado na placa vazia abre o nicho). `verify_colisao --sala 34` e `--sala 32` sem buracos, também resolvidas.

**Para os outros:**
- **[cenógrafo]**
  - a arte inteira da s9 (hoje é o funcional legível, tema `umida`, oito tochas): o poço alto, a escada, o patamar, a gaiola, o cesto, a roda;
  - a borda aberta do poço do contrapeso legível no escuro (a pedra da borda, a luz no fundo: as cordas e as pedras penduradas à vista);
  - os pesos embaixo da gaiola legíveis de baixo (o PEQUENO fica a ~7 px no celular do patamar, no começo);
  - a Biblioteca (`biblioteca.ts`, com `CAP2`): abrir a porta nova na parede leste do Átrio (z local -0,05, a -1,5, para o patamar da s9), o vão no
    alto da passarela da direita (para a porta do alto da s9, em z local -1,95) e a passarela de cima com acesso, onde ficam a cena do giz e a porta
    alta do Arquivo; a mesa do escritório sem o giz depois da cena; o Museu que pesa nomes (as balancinhas, o dado de pedra caído, NOME e COISA);
  - na s7: o canto do nicho com um pouco de luz e de vida (o dado de pedra é a anomalia que se nota), a laje que fecha o nicho e o caminho dela ao
    abrir (hoje ela desce para dentro do peitoril e some).
- **[narrador]**
  - o nome nos três idiomas (proposta: `'A Volta à Biblioteca': T('A Volta à Biblioteca', 'Back to the Library', 'De vuelta a la Biblioteca')` em
    `roomnames.ts`);
  - o subtítulo provisório «O peso leva quem fica.» (nos três idiomas: «Weight carries whoever stays.» / «El peso lleva a quien se queda.»);
  - o rótulo da manivela («Girar a manivela» / «Turn the crank» / «Girar la manivela»);
  - o título dos autos;
  - a s10: «ACENDER BRASEIRO TRÊS» e «ACENDER BRASEIRO UM».
- **[motor]** a cena do giz (`textos.md` §2: o friso, a caixa escrevendo com a mão, o pular) e o caminho do alto da s9 até a passarela do Átrio e
  dela até o Arquivo (uma ponte como a da Escadaria, `pontes` na planta).

### 134.1 A Gaiola: a arte e a leitura; as passagens da Biblioteca (cenógrafo)

**O que não mudou** (o puzzle): o bloco `SALA` que o verificador lê, as massas, as alturas, os alcances, a manivela, `floorAt`, o `groundY`, a regra
da roda, o Fogo nas cordas e a queda (com o teste `inside`). `verify_c2_elevador` passou depois da arte; `verify_colisao --sala 34` deu zero buracos,
também com `--resolvidas`.

**A sala resolvida no navegador** (PC 1280 × 720 e celular 844 × 390, com toque; servidor próprio na 5318, sem recarga):
- a queima da k2 foi pelo gancho `__elevador.burn` (ver «O que fica para decidir»);
- a gaiola desceu ao patamar;
- a escada subida a pé (W), sem tranco;
- a entrada na gaiola pela porta da direita, a pé;
- o dado de Peso posto no cesto, de dentro, por cima da grade baixa;
- a subida com o jogador até 15,3 e a sala resolvida;
- no alto, a pé até a porta: a chegada (com a s9 como última sala, é o fim da demonstração).

**O lugar.** É o poço de carga do Arquivo: a gaiola subia tábuas e livros do fundo até o 2º andar da Biblioteca. Visto do fundo, um poço de 21 m que
sobe para o escuro, «de novo no fundo».

**O que se lê de baixo:**
- **As cintas dos andares.** Uma fiada de pedra lavrada clara (a pedra do kit, lisa, sem as juntas da cantaria):
  - fica na altura do patamar e na do alto, nas paredes da esquerda, da frente e da direita;
  - a coroa fica embaixo do teto, nas quatro paredes;
  - sai 10 cm (o contorno do pós-processo a desenha; menos de 12, a parede que o dado já respeita);
  - olhando para cima da entrada, são linhas claras que sobem em perspectiva e contam os andares.
- **Os trilhos-guia da gaiola.** Dois perfis em T de ferro na parede do fundo, presos por mãos-francesas a cada 1,6 m.
  - Vão de cima da caixa da máquina do patamar até acima da gaiola lá no alto.
  - As sapatas da gaiola, embaixo e em cima, os abraçam.
  - Do fundo, são duas linhas de ferro que levam o olho até ela.
- **O lampião da gaiola** (anda com ela; a luz vai junto, no `place`).
  - Pende de uma haste de 70 cm embaixo do piso, na beira da frente, no meio.
  - Lá no alto, é a única luz quente do poço: o objetivo.
  - Acende de baixo e de frente os dois pesos, a 1 m deles (mais perto, eles estouravam em laranja e liam como brasa).
  - Fica a 3,2 m da cartela do IGUAL e não faz sombra.
- **Os pesos da gaiola.** As cintas de ferro desceram pelos lados, em ferro escuro, e só dobram um dedo por baixo.
  - A cara de baixo de cada pedra ficou inteira e clara.
  - A pedra aferida ganhou o fundo de luz própria das Pontes Levadiças (`PALE.emissive`, vale também para as pedras do cesto).
  - Do patamar, no começo, na captura do celular: o GRANDE tem ~22 px de largura e o PEQUENO ~14 px (o tamanho não mudou). Antes, cinza
    quase da cor do piso; agora, as duas manchas mais claras do quadro.

**A borda do poço do contrapeso:**
- a capa de pedra lavrada clara, de 35 cm, rente ao vão, com um fundo de luz própria;
- a cantoneira de ferro na quina, por cima do chão (3 cm, sem caixa);
- nada sai da quina para dentro do poço: é por cima dela que o Fogo desce até as cordas. Um lábio de pedra que saía 6 cm foi tirado;
- **dois lampiões baixos**, um em cada canto da frente do poço, 1,55 m abaixo do chão, fora do caminho do cesto, dos braços e das pedras:
  - acendem por igual a cara das duas pedras que se vê da borda (nenhuma é «a certa» pela luz);
  - da beira, o GRANDE e o PEQUENO se leem como pedra clara;
  - saiu a tocha do fundo do poço: atrás do cesto, ela acendia as costas das pedras.

**O resto da luz** (sete tochas, dois lampiões no poço e o da gaiola; eram oito tochas):
- no fundo: a da entrada, a do meio da escada (na parede de frente) e a do fim do corredor;
- no patamar: a do fundo e a de cima do vão do cesto;
- no alto: as duas da porta.

**A escada.** Uma capa de pedra clara no alto do parapeito, degrau a degrau: da entrada, uma linha clara que sobe até o patamar.

**Em cima:**
- os mancais da roda: bloco de pedra lavrada com tampa de ferro, sobre uma mísula, em cada parede;
- os barrotes do teto a cada 1,8 m.

**A água** (o tema úmido do capítulo):
- os escorridos descem das juntas do teto pela esquerda, pela direita e pelo fundo;
- a linha da umidade fica no pé das paredes do corredor e do poço;
- a 2ª gota do som mudou para (-1,45; -7,5): o motor a desenha caindo 15 m, da laje do alto, no chão molhado perto da borda (antes ela ficava
  num ponto sem teto a menos de 16 m e não se desenhava).

**Quem passou:**
- a vela e a contagem riscada de quem esperou no fundo, no canto da entrada à esquerda;
- o chão gasto: da entrada à borda e ao pé da escada; no patamar, até a porta da gaiola; no alto, da gaiola à porta.

**Movimento:** um morcego cruza o alto do poço, embaixo da coroa, de vez em quando. A sala passou a chamar o `kit.bake`: a fumaça das tochas e as
sombras de contato, cada uma num desenho só.

**A Biblioteca com `CAP2`** (`biblioteca.ts`; sem `?cap2=1`, nada muda).
- **Conferido que o capítulo 1 ficou igual:** a impressão da sala sem `?cap2=1`, antes e depois, deu o mesmo:
  - a conferência de colisão: 426 malhas, 1.229.933 pontos, 35.861 casas;
  - os retângulos em toda a sala, pelo `rectsNear`.
  As capturas também são iguais.
- **A parede leste, do fim da passagem do Museu à frente (z -6 a 2),** é a parede de uma porta de sala (`buildDoor` num quadro): o mesmo tijolo
  do Átrio, com 30 cm.
  - **A porta nova,** em z -0,05, no térreo: o aro, a pedra-chave, a gema apagada e a laje com o glifo da porta.
  - **Fechada:** no capítulo 1 é a promessa que se vê ao passar. Quem a abre é o motor, quando o jogador vem do patamar da s9 (`setOpen(1)` e
    a gema em laranja, como a porta da Biblioteca). O gancho de teste `__bibNova(1)` abre e põe os retângulos do corredor dela.
  - **O corredor de 3,2 m** atrás dela é o de toda porta. O resto, até a parede da s9 (3,3 m), é do corredor de ligação.
- **O vão alto,** em z -1,95: um furo em arco na mesma parede, com o chão rente à passarela, o aro de pedra lavrada do lado dela, a pedra-chave e a
  soleira.
  - Do Átrio, é uma porta escura lá em cima.
  - Até o corredor do alto da s9 existir, um retângulo barra o fundo dele (na espessura da parede).
- **A passarela de cima da direita é de andar:**
  - desce 12,5 cm (o chão fica a 8,8 m, rente ao alto da s9: +7,3 no mundo);
  - o `groundY` e o `dieFloor` a leem para quem está a mais de 8,2 m (o vão alto incluído);
  - o dado pousa nela e bate no guarda-corpo (caixas);
  - o jogador bate no guarda-corpo, na parede do fundo e nas paredes de cima das passagens das alas da direita;
  - estantes, atril e a parede da grade do escritório ganharam altura nos retângulos (sem ela, barravam quem anda lá em cima);
  - percorrida a pé, do vão alto até o fundo (z -25,7), sem tranco.
- **A porta nova fechada barra no térreo** (o jogador para a 30 cm dela). O rodapé e a faixa de sombra do pé da parede param nela.
- **Onde ficam a cena do giz e a porta do Arquivo** (o espaço ficou livre):
  - **a porta alta do Arquivo** (s10) na parede leste, em z -23,05, chão a 8,8 (DOOR_BIB2 da planta). É o fim da passarela da direita, em
    cima do escritório do Escrivão. Esse trecho de parede é inteiro (z -26 a -18) e não tem nada;
  - **o peitoril do giz** no guarda-corpo da passarela, de frente para o vão do Átrio, entre z -19,5 e -21 (x 4,65, o alto a 9,7). Fica a 2 m da
    porta do Arquivo e longe das passagens das alas. Quem está ali vê, do outro lado do vão, a passarela da esquerda e o vão da Escadaria: é por
    onde o friso daria a volta.

**O que fica para decidir:**
- **[enigmista] O Fogo nas cordas da s9 não queima no arremesso.** Testei 14 arremessos de verdade (`act()` com a mira de Fogo), de sete
  lugares da borda, nas duas cordas: nenhuma queimou, com o arquivo de antes da arte e com o de agora. Com o dado posicionado (seis vezes, só com
    o arquivo de agora), também não.
  - O dado desce em arco íngreme e bate no braço do cesto, que fica em cima da corda. Isso acontece antes de entrar na janela da queima (até o
    alto da corda + 10 cm). É o caso da ry do §133.2.
  - A regra nova de lá (a zona que inclui o ferro de onde a corda pende, conferida a cada passo da física em `clampDie`) resolveria aqui também.
  - Nos testes, a queima foi pelo gancho.
- **[enigmista] A caixa do dado da manivela não cobre a ponta da manivela.** O cabo sai 8 cm além dela (1,2; 16,8; -13,5, a do alto).
  - `verify_colisao` só o acha começando do alto: do começo da sala ele não chega lá.
  - Não mexi: é da manivela.
- **[enigmista] A queda** continua com `inside`, como pedido. O `ctx.here()` do §133.2 pode somar-se a ele quando entrar no jogo.
- **[motor]**
  - os dois corredores de ligação (`SPECIAL2`): do patamar à porta nova e do alto ao vão alto;
  - desenhar a Biblioteca da s9 e a s9 da Biblioteca pelos vãos (`see`);
  - abrir a porta nova quando o jogador chega pelo patamar;
  - tirar o retângulo do fundo do vão alto.
- **[narrador]** A nota do friso ilegível de perto fica só como nota: a cena do giz não foi feita.
- **[Pedro]** A porta nova fechada mostra, no capítulo 1, a gema apagada e o glifo da porta, como toda porta que a Casa ainda não abriu. É a
  promessa do Metroidvania, mas pode parecer um puzzle no Átrio. A alternativa é uma laje lisa, sem o glifo, até abrir.

## 135. A cena do giz, no 2º andar da Biblioteca, e as passagens entre a s9 e a Biblioteca (`?cap2=1`; cenógrafo)

**Aprovada pelo Pedro.** O roteiro é o do narrador (`docs/cap2/textos.md` §2). A cena está em `src/scene/rooms/bibGiz.ts`, montada pela
Biblioteca só com `CAP2`. Sem `?cap2=1`, a Biblioteca e o capítulo 1 ficam idênticos (conferido como no §134.1: 426 malhas, 1.229.933 pontos,
35.861 casas, o mesmo hash dos retângulos e as mesmas capturas).

**O lugar** (coordenadas locais da Biblioteca):
- **o Escrivão** fica na passarela de cima da direita, em x 5,58 e z ≈ -20,1 a -20,8 (ele anda junto da escrita);
- **a mureta** fica atrás dele, entre ele e quem chega (x 5,42 a 6,0; z -19,75 a -19,45; 1,25 m, com capa):
  - ele fica de três quartos de costas, de frente para a parede;
  - a uns 5 m, a mureta esconde da cintura para baixo (o cinto não entra no quadro);
  - a passagem do lado do guarda-corpo fica com 0,66 m entre os dois;
- **o trecho liso do friso** (z -21,7 a -19,8, uma laje mais clara) é onde ele escreve as três frases a giz:
  - EU ESCREVER SENTENÇA e VOCÊ LER SENTENÇA ? têm 20 cm;
  - EU ESPERAR VOCÊ fica embaixo, menor (15 cm);
  - o giz é frio: `chalk` em `makeInscription`;
- **o giz** fica na capa da mureta (x 5,72; z -19,55), não no guarda-corpo (x 4,65), como a nota do §134.1 propunha: assim ele o deixa
  entre os dois. O aviso é «Pegar o giz»;
- **a lamparina dele** (a do escritório) fica no chão atrás dele, encostada na parede:
  - a luz cai no trecho liso e ele fica de contraluz;
  - ao ir embora, ele a leva na mão, e o fundo da passarela fica no escuro;
- **a porta do Arquivo** (s10) fica livre, em z -23,05 (o friso pula esse trecho).

**O friso** (`src/story/friso.ts`, `FRISO`). É uma faixa de pedra lavrada em volta da galeria, na altura dos olhos de quem anda na passarela
(10,3 m). O caminho segue a ordem da leitura:
- parede oeste, do fundo para a frente; parede da frente; parede leste, da frente para o fundo, ao longo da passarela; parede do fundo;
- tem uma palavra talhada por sala do caminho, na ordem das salas (os respiros são as pausas);
- a última palavra fica logo antes do trecho liso; as outras vão para trás, a 1,25 m uma da outra;
- o friso não tem palavra no vão alto, no trecho liso, na porta do Arquivo, nem em cima das lamparinas da C-Bib (a luz quente delas fazia a
  palavra parecer acesa);
- **as palavras ficam escondidas até o jogador chegar lá em cima:** lidas do térreo, no capítulo 1, entregariam o que ele ainda não viu;
- **o trecho escuro** vai do trecho liso pelo fundo até a primeira palavra (o que vem depois). É gasto, com sulcos tortos e lascas que não se
  leem nem de perto. Não é escrita: o caderno não o lê e o Fogo não o acende.

**Hoje cada sala dá o título dos autos dela** (`ROOM_AUTOS`): uma palavra do léxico, já escrita no jogo, e a fileira delas é a frase que ele
atravessou. **[narrador]** Se tiver de ser a frase da porta de cada sala, troca-se `words` em `friso.ts` e a cena reparte o friso sozinha.

**O roteiro** (as fases de `bibGiz.ts`):
1. **O gatilho:** o jogador sobe pela gaiola, sai pela porta do alto da s9, atravessa o corredor e o vão alto. O Escrivão aparece com ele lá em
   cima, escrevendo (o do escritório, o do capítulo 1, some). A uns 5 m: `freeze`, o olhar nele e «Desta vez, perto.».
2. **As duas frases:** o giz escreve EU ESCREVER SENTENÇA símbolo a símbolo, e a caixa de conversa escreve junto com a mão; depois VOCÊ LER
   SENTENÇA ?. No PERGUNTA, só o capuz se vira para o jogador.
3. **A espera:** dois segundos de nada.
4. **A Casa responde:** acendem as palavras das salas visitadas (o caderno sabe quais), com a luz das frases acendíveis.
   - A primeira fica no começo do friso, do outro lado do vão. Depois vem a seguinte, cada vez mais depressa (0,85 s × 0,86ⁿ, no mínimo 0,13 s).
   - Cada uma toca a nota da escrita que acende (`glyphLight`).
   - A câmera acompanha em etapas e para na última acesa, ao lado do giz.
   - O dado empina e olha o friso.
5. **De volta a ele:** «A Casa inteira é uma frase. E eu estou dentro dela.».
6. **O giz:** ele tira o toco da manga e o deixa na mureta, de três quartos. Depois escreve EU ESPERAR VOCÊ.
7. **Ele vai embora:** pega a lamparina e anda pela passarela até o escuro, rumo à porta do Arquivo, e some na distância. O jogador é solto e
   vem o marco `escrivao`.
8. **O giz é do jogador:** «Pegar o giz», «Deixou para mim.» e o dado: `voce escrever`, com o desenho da pena. Depois da cena, a mesa do
   escritório fica sem o toco de giz.

**Pular:** como a abertura, pela plaquinha «Segure para pular» (`ctx.cutscene`, novo; ver o motor, abaixo). Deixa o estado final: as três frases,
o friso aceso, o giz na mureta, o Escrivão longe e o marco. O «Pegar o giz» continua do jogador. **Voltar ao jogo salvo** depois da cena também
encontra o estado final.

**O fim da demonstração** passou da s9 para a Biblioteca (`Room.demoEnd`, novo): com o giz na mão, quem segue o Escrivão no escuro e passa de
z -22,15 na passarela. A porta do alto da s9 não encerra mais nada (`exitReached` saiu de lá).

**O motor** (edições pontuais; `scene.ts`, `types.ts`):
- **`Room.links`, as ligações fora da fila:** a s9 e a Biblioteca não são vizinhas na lista. Cada uma declara onde a geometria dela acaba, e o
  motor faz um corredor de ligação reto entre as duas pontas (até 10 cm de desvio de lado, que a planta arredonda). A ponta `own` é a dona do
  corredor (a s9, nos dois). São dois:
  - **o térreo:** do vão no patamar da s9 (novo, na parede da direita, em z -10,5, com verga e soleira) até a ponta do corredor da porta nova da
    Biblioteca (2,9 m, a -1,5 no mundo);
  - **o alto:** da ponta do corredor da porta do alto da s9 até o vão alto da passarela (3 m, a +7,3). O retângulo provisório do fundo do vão
    alto saiu.
- **As duas salas se desenham uma da outra:** cada ligação vira uma passagem (`portals`), e a sala do outro lado entra nas ativas (é desenhada
  quando a passagem está à vista, como as vizinhas). O corredor de ligação conta na colisão das duas salas. O mapa do caderno ganha os dois
  caminhos (não conferido na imagem do mapa).
- **A porta nova abre quando o jogador vem do patamar** (no corredor dela, do lado de lá) e fica aberta: a laje sobe e a gema acende em laranja.
  Do Átrio, no capítulo 1, ela segue fechada.
- **Na s9:** as paredes do corredor da porta do alto só barram lá em cima (barravam o vão do patamar), e o `floorAt` conhece o chão do vão do
  patamar.
- **`ctx.cutscene(skip)`** é a cena de uma sala que se pula como a abertura: a plaquinha aparece enquanto ela está registrada, e segurar
  chama `skip` e limpa a conversa.
- **`Room.demoEnd`** é o fim da demonstração numa sala que não é a última.
- **A planta não mudou:** as pontas ficam onde `SPECIAL2` diz (DOOR_BIB e a porta do alto da s9). `planta_cap2.py` não foi regenerado.

**Testado** (servidor próprio na 5318, sem recarga; PC 1280 × 720 e celular deitado, 844 × 390, com toque):
- a sequência inteira, nos dois:
  - a k2 queimada pelo gancho (o arremesso não queima, §134.1);
  - a gaiola subindo com o jogador;
  - a pé, para fora da gaiola, pelo corredor do alto e pelo vão até a passarela (no PC, o roteiro do teste travou no alto entre a gaiola e a
    porta e o jogador foi posto na porta; no celular, tudo a pé);
  - a cena inteira (as fases 1 a 10);
  - «Pegar o giz», o pensamento e o dado;
- pular, nos dois;
- voltar ao jogo salvo depois da cena, nos dois. Pela tela de espaços, `mdd-play`: o jogo volta à passarela com o friso aceso, o giz na mureta
  e o Escrivão longe. Pegar o giz e seguir pela passarela no escuro encerra a demonstração;
- do patamar da s9, a pé, pela porta nova até o Átrio.

**Para os outros:**
- **[narrador]**
  - o conteúdo do friso (os títulos dos autos ou as frases das portas, `friso.ts`);
  - a nota do trecho escuro ilegível ficou feita (sulcos que não são escrita);
  - nenhuma fala nova: as três dos pensamentos são as da tabela, nos três idiomas.
- **[enigmista]**
  - o Fogo nas cordas da s9 (§134.1) continua: na prova da cena, a corda foi queimada pelo gancho;
  - o `exitReached` da s9 saiu (o fim da demonstração é o `demoEnd` da Biblioteca); o verificador da s9 não o lia.

**Decidido pelo Pedro (30/11):** o friso fica com **os títulos dos autos** (uma palavra por sala já passada; as frases das portas dariam ~130
símbolos numa faixa só) e a **porta nova do Átrio** fica como está no capítulo 1, fechada, com a gema apagada e o glifo (uma promessa, não um
puzzle: nada nela se acende nem se mexe). As cordas da s9 já queimam com o arremesso de verdade (§133.2).

## 136. A sala 10 do capítulo 2: O Arquivo Alto, a torção da Balança Acesa, e o giz que lê (`?cap2=1`; enigmista)

> **O puzzle desta seção foi refeito em 06/12 (§167, «as frases que pesam»).** A sala, a arte (§136.1), a história e o segredo continuam.

**A sala** (`src/scene/rooms/c2arquivo.ts`; ficha s10 em `docs/cap2/puzzles.md`, 3ª rodada; nível 6; `tools/verify_c2_arquivo.mjs`, reescrito: ele
LÊ o bloco `SALA` da sala; a solução no `PUZZLES.md`, Sala 35). A mesma máquina da s7 (`pesoRoberval.ts`, os braseiros pendurados que caem acesos)
com as quatro torções da ficha: os tamanhos misturados (UM e DOIS GRANDES e TRÊS PEQUENO à esquerda, QUATRO e CINCO PEQUENOS à direita), a porta
sem conta (só «IGUAL CONFIRMADO» na cartela), a confirmada numa **tábua lisa** que o giz lê e o dado no outro prato.
- **Onde fica:** S[110] em `planta_cap2.py`, agora uma `Room` de verdade (`Room(110, 'E', 64, 37, 'L', -10, 'F', 0)`): o retângulo da planta
  aprovada, sem mudar nada (62–80 × 30–44, 18 × 14 m, o chão a +7,3, o teto a +11,8), girado para o leste. Entra-se pela parede oeste, em z 37,
  vindo da **porta alta da Biblioteca** (DOOR_BIB2); sai-se pela parede da esquerda (a norte), em x 74, para o Mirante (o corredor 10→11, 22 m,
  continua o da planta). Sem furo. `--checar` não acusa nada; o quadrado da face 4 continua exato. As duas imagens da planta foram refeitas.
- **A geometria, as massas e as frases** ficam no bloco `const SALA = {...}; // fim da SALA`, em JSON puro, que o verificador lê.

**A 3ª rodada da ficha (o que não cabia no motor):**
- **«ACENDER TRÊS» e «ACENDER UM» viraram «ACENDER BRASEIRO TRÊS» (a lisa) e «ACENDER BRASEIRO UM» (o boato)**, como na s7: o número depois da coisa
  é nome (`LINGUA.md`). Lida como quantidade («acender três»), a lisa chega à mesma resposta (o verificador mostra): não abre outra.
- **As bacias cresceram** (raio 1,1 m, braço 1,65): dois GRANDES e um PEQUENO cabem atrás, com 6 cm entre eles, e o dado (44 cm) na frente.
- **A lisa fica à esquerda da moldura, no mesmo plano** (a estela dela), atrás da bacia da esquerda, perto dos braseiros dela; a moldura talhada de
  frase confirmada (a `plaque`) aparece, a frase não. Esfrega-se de pé na frente da bacia da esquerda (3,45 m; o giz risca até 4,5).
- **A frotagem:** com a cal de sempre, a palavra revelada era branco sobre o giz branco e não se lia. Nas tábuas que se esfregam, as palavras
  ficam por cima do giz e ESCURAS (o sulco no meio do giz); a sala cuida da cor delas (`burnable`). Aceita, a lisa acende em ouro, e se mostra
  também para quem acertou sem esfregá-la.
- **O ensino do giz que lê** (orgânico, sem aviso e sem punição): a 1ª tábua da estante da direita, perto da entrada, na altura dos olhos, está
  gasta e lisa, e alguém já esfregou giz na metade dela: VOCÊ ACENDER aparece (o giz de outra pessoa, um decalque, e o toco gasto no chão
  embaixo); esfregar o resto mostra a mesma frase das vizinhas. É a demonstração antes da lisa do puzzle.
- **O erro mostra o porquê, com três sinais:** pende (MAIS e MENOS); no meio, a Casa conta os boatos verdadeiros um por um e, se a conta não dá
  dois, o DOIS da lei pulsa; se o TRÊS não caiu, a moldura da lisa pulsa (a legenda nova «A Casa confirmou outra coisa.», **[narrador]**). Quem
  ignora a lisa e tenta a outra resposta que as frases deixam vê só a lisa pulsar.
- **Um julgamento por erro:** na s7, depois do escuro, o dado de Peso que ficava na bacia não julgava de novo porque a porta pedia três ignições.
  Aqui a porta não conta: o escuro repunha a sala e o dado, ainda na bacia, mandava pesar de novo (um 2º escuro). O julgamento agora espera o dado
  voltar à mão depois de um erro.
- **O Fogo nos braseiros, a regra da s8** (§133.2): o dado de Fogo acende o braseiro quando encosta na cesta ou na corda dele (o fogo desce pela
  corda até as brasas), conferido a cada passo da física em `clampDie` (`queima` no bloco `SALA`), com a mira (`fireAim`), a ajuda de mira
  (`fireNear`), a trava «só o mirado» (`lock`) e um toque por arremesso (`shotGate`). Os pendurados não têm caixa: o dado passa pelos vizinhos.
- **O escuro pergunta `ctx.here()`:** quem sai da sala no meio do erro encontra tudo reposto, sem escuro.

**A prova** (`verify_c2_arquivo.mjs`, OK): uma resposta entre 64 (qualquer conjunto × o lado do dado); só a balança deixa 8; sem a balança, 4
conjuntos; sem a lisa, 2 (o giz é necessário); com o TRÊS caído, a balança obriga um GRANDE da esquerda, um PEQUENO da direita e o dado na
direita (4); cada boato e a lei são necessários; os hábitos, o número como peso, o hábito da s7, as leituras erradas do E e as do número fecham;
todo erro no meio mostra o que falhou. **A geometria com o arremesso do motor** (a mão, o ponto livre, o arco de `arcTo`, a ajuda de mira, passos
de 1/120 s, o quique nas caixas da balança, da moldura, da lisa e das réguas): numa grade de 25 cm na frente da balança, cada braseiro acende de
167 a 184 lugares (PC e celular iguais); do lugar de leitura, os cinco. O posicionar alcança as duas bacias; os nomes (9 px no celular) e a
moldura (10 px) se leem do lugar de leitura; a linha do olho até a moldura passa por cima das chamas baixas e por baixo dos pendurados; a lisa
se esfrega e se lê; a tábua mais velha se vê inteira da entrada; o ensino e as tábuas da história ficam longe da balança; o soquete da p23 fica a
3,2 m dos pratos e da lisa. **O custo:** ao acaso ~32 tentativas de ~17 s (~9 min); quem entende só a balança, 4,5 na média; com a lisa, 2,5; quem
lê tudo, 1. **A régua:** 6, o mesmo da ficha; mais pesado que a s9 (três ferramentas, três camadas e a torção da s7).

**A história** (`docs/cap2/textos.md` §3): as estantes até o teto (a da direita, com um pilar e a tocha no meio, e a do fundo), as tábuas legíveis
na altura dos olhos perto da entrada («VOCÊ ACENDER CASA CONFIRMADO» e «PENA IGUAL CRIME CONFIRMADO»; ao olhar a primeira, se o marco `peso` existe,
o pensamento «A mesma frase. Aqui, outra marca.», uma vez, sem travar); a **tábua mais velha** no fundo, de frente para quem entra (o relevo do vulto
que fala com a marca BOATO e os que apontam; «CRIME IGUAL MENTIR CONFIRMADO»; o achado de CRIME); a **ala escura** no canto do fundo à esquerda,
com o **soquete frio** na ponta da estante (o segredo da p23: o dado de Fogo nele acende a lamparina da ala e mostra a vaga vazia; a folha aparece
quando a p23 existir em `herpages.ts`). Força 0 na escada E2.

**O motor** (edições pontuais):
- **`Room.linkedEntry`** (`types.ts`, `scene.ts`): a entrada desta sala não vem da porta da anterior na lista (a s9, que leva ao vão alto), e sim de
  uma ligação (`links`, §135). O motor não faz o corredor da fila, nem a passagem, nem o caminho do mapa entre as duas. A ligação `bib-arquivo` vai
  da face de dentro da entrada do Arquivo (a dona do corredor, como os corredores da fila, que cobrem a espessura da parede) até a porta alta da
  Biblioteca: 5,3 m retos, a +7,3.
- **A Biblioteca** (`biblioteca.ts`, só com `CAP2`): o trecho do fundo da parede leste (z -26 a -18) virou uma peça com o vão em arco na altura da
  passarela, em z -23,05 (ARQ_Z), com o mesmo aro, pedra-chave e soleira do vão alto (o código do aro virou uma função, `aro(z)`, para os dois); as
  caixas do dado e os retângulos do jogador (no térreo a parede inteira; em cima, menos o vão); o chão do vão no `onPass`; a ligação nos `links`.
  Sem `?cap2=1`, nada muda.
- **O fim da demonstração passou para a porta do Arquivo Alto** (a última sala: `exitReached`, pela porta da esquerda, depois de a Casa aceitar). O
  `demoEnd` da Biblioteca (seguir o Escrivão no escuro) saiu, de `biblioteca.ts` e de `bibGiz.ts`. O Escrivão continua indo embora rumo à porta do
  Arquivo e sumindo na distância.
- **O giz depois de recarregar:** `CHALK_OK` era só a sala de teste; com `?cap2=1` o giz da cena da s9 sumia ao voltar ao jogo salvo (o marco `giz`
  ficava, a mão não). Agora vale também com `CAP2`.

**Conferida no jogo** (servidor próprio na 5327, desligado no fim; PC 1280 × 720 e celular deitado 844 × 390, com toque): entrar andando da
passarela da Biblioteca pela porta alta; a solução inteira, nos dois, com arremessos de Fogo de verdade e o dado posicionado; o erro sem a lisa
(UM + DOIS + QUATRO + CINCO, o dado na direita: no meio, acendem os dois boatos do UM e a lisa pulsa); o hábito da s7 (DOIS + TRÊS + QUATRO com o
dado na esquerda: pende); um escuro por erro e o dado de volta à mão; o giz de verdade (o pincel do motor) na lisa e na tábua do ensino; o
pensamento; o soquete da ala; a saída pela porta da esquerda (o fim da demonstração). `verify_colisao --sala 35` e `--sala 11` sem buracos,
também com `--resolvidas`.

**Para os outros:**
- **[cenógrafo]**
  - a arte inteira (hoje é o funcional legível, tema `umida`): o arquivo como lugar (as estantes, as tábuas, a luz; a tocha na lisa da estante do
    ensino deixa a pedra laranja demais), a balança da s7 com as bacias maiores;
  - a lisa reconhecível como lisa e polida (hoje um retângulo claro com a moldura); a tábua do ensino fica a 68° do olhar de quem entra: um
    pouco mais de vida em volta dela (o toco de giz, o pó) ajuda a ser achada;
  - a ala escura escura de verdade (a luz ambiente da sala a deixa visível) e a vaga vazia;
  - a tábua mais velha (o relevo é um desenho provisório no traço dos Banhos Secos) e a grade no chão para a Balança do cap. 1 lá embaixo (a
    oportunidade da planta, §7);
  - a porta alta na Biblioteca (o vão e o aro são os do vão alto; a parede nova é uma peça só com o vão) e o corredor de ligação.
- **[narrador]** (feito, 30/11; `textos.md` §3, «No jogo»)
  - o nome fica «O Arquivo Alto» / «The High Archive» / «El Archivo Alto» (o térreo já é um arquivo de sentenças; prepara o Arquivo na rocha do
    cap. 4); o subtítulo «Tábuas até o teto.» / «Tablets to the ceiling.» / «Tablas hasta el techo.»;
  - o título dos autos fica CRIME (não bate: ela nomeou o lugar, os autos o que ele guarda; e a sala fica em cima da Balança do cap. 1, título
    PENA: «PENA IGUAL CRIME» empilhada na planta);
  - as três legendas do erro ficam («A Casa confirmou outra coisa.» é da família de «A Casa contou outra coisa.» e «O fogo escreveu outra coisa.»);
  - as formas «ACENDER BRASEIRO TRÊS CONFIRMADO» e «ACENDER BRASEIRO UM BOATO» ficam (nome depois da coisa, como na s7);
  - a 2ª linha das tábuas e a frase da tábua mais velha ficam como estão (a 2ª linha é avistada, para a s18);
  - a **p23** entrou em `herpages.ts` (com `CAP2`): «Prometi parar de contar. Contei as tábuas: duzentas e poucas.» / «Tem um lugar vazio. Cabe
    mais uma.»; com ela, a folha aparece na vaga quando a ala acende.
- **[Pedro]** O fim da demonstração com `?cap2=1` agora é a porta do Arquivo Alto (não mais seguir o Escrivão no escuro da passarela).

### 136.1 O Arquivo Alto: a arte (`?cap2=1`; cenógrafo)

**A intenção.** O cartório da Casa: as sentenças dos condenados antigos guardadas uma a uma, até o teto. É o alto da Casa, **seco**: pó, não
água. O foco é a balança com a moldura e a lisa, enquadradas pelas estantes. Depois vem a tábua mais velha, no fim da perspectiva da estante da
direita, e o canto de leitura do ensino, perto da entrada. **Nada do puzzle mudou:**
- o bloco `SALA` está igual, e também as posições e alturas da balança, dos braseiros, das bacias, da lisa, da moldura e da porta;
- `verify_c2_arquivo.mjs` passa;
- o arremesso mais alto do verificador passa a ~3 m (medido); as vigas novas começam em 3,95 m.

**O que mudou** (`src/scene/rooms/c2arquivo.ts`, fora do bloco `SALA`):
- **As tábuas.** As caixas lisas de antes viravam degradês laranja e vermelhos na paleta, perto da chama, e liam como armazém. Agora são quatro
  texturas em metros: tábuas em pé de lado, deitadas em pilha, de frente gastas (riscos rasos e escuros, nunca cal) e lisas. A pedra é a
  verde-cinza do capítulo.
- **As estantes viraram escaninhos**, com divisórias a cada ~55 cm. A grade de nichos separa um arquivo de uma biblioteca: as tábuas em fila
  liam como livros. Em cada nicho fica uma coisa só: a pilha deitada, o maço em pé (às vezes com uma tombada na folga), uma de frente encostada
  no fundo, ou nada. Por cima, uma cornija; nada passa de 3,92 m.
- **A verga do capítulo.** São quatro vigas de pedra lavrada (z 0,3, -4,4, -12 e -14,6) sobre mísulas na parede da esquerda; na direita, elas
  assentam na cornija das estantes. A do fundo assenta na estante da ala. A de -12 rachou e levou estribo. Todas têm caixa e ficam longe da
  régua dos braseiros (z -8,8).
- **A escada de mão.** É de madeira velha, encostada na estante da direita (z -5,65), com caixa. É cenário.
- **A luz:**
  - saiu a tocha da parede da entrada, à direita: a 3 m do ensino, ela o deixava laranja e chapado;
  - no lugar dela entrou o **lampião do canto de leitura**:
    - fica pendurado do teto por corrente, 1,9 m acima e ao lado da tábua (acima da escrita, a mais de 1,6 m);
    - a luz é pálida e de óleo, mais fraca que as tochas, e balança um nada;
    - faz uma ilha quieta em volta do **banquinho** de quem leu;
  - a tocha do fundo foi 0,8 m para a direita, mais longe da ala.
- **O ensino** (a pedido do enigmista):
  - a tábua está puxada 3,5 cm para fora das vizinhas, a silhueta que quebra a fileira;
  - é de pedra lisa, mais clara e limpa (as outras têm pó);
  - embaixo dela, o banquinho, o toco de giz e um caco, e o pó de giz no chão. O pó é **cinza frio**: branco, sob a chama, virava pontos laranja
    no chão, e isso é a gramática das brasas.
- **A lisa.** Pedra polida do tamanho da tábua (53 px por metro): grão fino, um veio e o polido pintado em duas faixas diagonais bem leves. Um
  reflexo de verdade viraria borrão no pixel.
- **A tábua mais velha:**
  - o relevo agora é o desenho da série dos achados, `achadoTexture('crime')`, com a cal mais baixa (ela pegava o laranja da tocha e lia
    dourada);
  - a tábua é uma peça só, mais grossa, com a **quina de cima à direita partida** fora do desenho e o caco no pedestal;
  - a rachadura do desenho continua na pedra.
- **A ala escura** (escura de verdade):
  - as peças dela têm materiais só dela, a 22% da cor;
  - um preto em degradê cobre o chão, a parede e o teto da ala, e um véu na boca dela;
  - a marca clara da vaga fica escura também (no escuro, entregava o segredo);
  - acesa a lamparina, tudo clareia em ~1 s;
  - o soquete fica fora, à luz da sala.
- **O chão é seco** (as lajes sem o brilho molhado), sem linha de umidade, com pó: a sombra de contato no pé das estantes e teias nos cantos
  altos.
- **A grade no chão** (a oportunidade da planta): o Arquivo fica em cima da Balança do capítulo 1, e a balança nova bem em cima da velha.
  - Onde: x -0,05 a 1,15, z -6,9 a -5,7 (`GRADE`), na frente do prato da direita; o lugar de leitura fica 25 cm à esquerda.
  - Como é: ferro em xadrez rente ao chão e o poço de cantaria de 3,8 m até o teto da Balança.
  - Sem soleira: qualquer moldura em volta fazia da grade uma laje emoldurada, a cara da placa de pressão.
  - O caminho gasto do chão passa ao lado dela (por cima, tampava a grade).
  - No meio do poço há um **véu frio e escuro**: a luz das tochas daqui atravessa o chão e deixava a sala de baixo quente, e os pontos de luz
    embaixo de uma grade liam como brasa.
  - O que se vê: o prato da direita da velha e os pesos caídos nele, lá longe, no escuro. Pisa-se por cima, e o dado para nela.
- **O corredor da porta alta é a antessala do Arquivo.**
  - De um lado, um parapeito baixo de pedra com pilhas de tábuas em cima; do outro, tábuas encostadas na parede.
  - Ficam longe do arco do meio, com 1,5 m livres.
- **A placa da porta alta** (`biblioteca.ts`, só com `CAP2`): em cima do arco, uma prateleirinha de pedra com três tábuas, sem palavra. Ela
  diferencia esta porta do vão alto da s9, que é igual. No nível dos olhos corre o friso, com o trecho liso das frases a giz logo ao norte, por
  isso ela fica no alto. Ressalva: lê-se pouco (pequena e escura de longe; da passarela, rente à parede, quase não se vê).

**O motor** (edições pontuais):
- **`Room.links[].dress`**: a ponta dona veste o corredor de ligação, como `dressCorridor` (com `toRoom`).
- **`Room.views`**: uma sala vista de outra por uma abertura que não é passagem. O motor faz só a passagem do desenho (a outra sala entra nas
  ativas e só se desenha com a caixa da abertura à vista), sem corredor e sem caminho no mapa. Hoje só a grade do Arquivo usa.
- **A Balança** (`balanca.ts`, só com `CAP2`): a boca do poço no teto (o furo com o aro de ferro, atrás do suporte do prato da direita) **só
  aparece depois de a sala resolvida**. Enquanto o puzzle está de pé, o teto é o de sempre: um alçapão logo atrás das cordas leria como parte
  delas. `GRADE_ARQ` tem de casar com `GRADE`.

**Conferido** (servidor próprio na 5341, desligado no fim; PC 1280 × 720 e celular deitado 844 × 390, com toque):
- a sala inteira resolvida com arremessos de verdade, nos dois:
  - entrar andando pela porta alta;
  - no PC, o erro do hábito da s7 (pende, escuro, tudo reposto);
  - o giz de verdade na lisa;
  - DOIS, TRÊS e QUATRO acesos e o dado de Peso na direita;
  - a Casa aceita, e a saída pela porta da esquerda até o fim da demonstração;
- a ala acesa pelo dado de Fogo no soquete;
- a Balança sem resolver (teto inteiro) e resolvida (a boca);
- `verify_colisao --sala 35`, `--sala 11` e `--sala 12`, também com `--resolvidas`: zero buracos;
- todos os `tools/verify_*.mjs`, `tsc` e o build passam;
- **sem `?cap2=1`**, as 24 salas ficam idênticas: as mesmas malhas, pontos e casas de `__mdd.colisao(i)`, sala por sala, comparadas com o
  HEAD numa cópia à parte.

**Para os outros:**
- **[enigmista]**
  - nada do puzzle mudou (ver acima);
  - a grade fica no chão, na frente do prato da direita: ninguém põe o dado de Peso nela por engano? Ela não tem moldura e não é placa;
  - o laranja que ainda aparece no ensino **de perto** é da `accentLight`, a luz presa à câmera na cor da face (o Fogo é laranja). É do motor
    e vale para toda pedra clara perto da câmera. Proposta: baixá-la com o giz na mão;
  - a s9 é vizinha do Arquivo na lista e não tem passagem até ele (`linkedEntry`). Por isso ela fica ativa e é desenhada o tempo todo enquanto
    se está no Arquivo (`cullNeighbors` desenha quem não tem passagem). Custo, não erro; vale conferir.
- **[narrador]** Nenhuma palavra nova. A placa da porta alta é sem texto; se um dia ela tiver uma palavra, o lugar é a tábua do meio.

## 137. A sala 11 do capítulo 2: O Mirante dos Pesos, o respiro 2 (`?cap2=1`; cenógrafo)

> `src/scene/rooms/c2mirante.ts`; na lista logo depois do Arquivo Alto (`MAIN_BUILDERS`, com `CAP2`); `roomnames.ts` («O Mirante dos Pesos» / «The
> Weights Lookout» / «El Mirador de los Pesos», placeholder para o narrador); `autos.ts` sem título (respiro, como a Casa das Máquinas). Área livre:
> sem trava, `isSolved` sempre verdadeiro; a porta já aberta. A C8 é do enigmista (§138); aqui, o desenho e o gancho.

**O lugar.** A galeria de onde se **assistia** às pesagens: uma loggia de verga (dois pilares, um com cinta, e a viga reta da borda) na borda sul do
salão de pesos, com **bancos de pedra** virados para o vão, como numa arquibancada. Quem assiste fica na meia-luz; a luz é do salão. No eixo da
entrada, a **varanda** avança 2,6 m sobre o vão (laje em três mísulas grandes; guarda de ferro sem meio-fio nem travessa do meio, para o olho descer
a ~70° até o fundo), e ao lado dela o **portão trancado** (corrente e cadeado) do patamar da **escada de serviço**, que desce rente às paredes leste e
norte do salão até o fundo: o atalho que abre depois da s18 (`planta.md` §7). A oeste, rebaixado 2,25 m, o **pátio da lousa velha** (a C8), com a
escada de 13 degraus rente ao arrimo da galeria; uma **passarela** rente à parede sul passa por cima dele e chega ao **terraço** do oeste: o furo da
face 4, o mural da Balança grande e a porta para a s12.

**A planta.** A caixa é a da estimativa (`planta_cap2.py`, S[111]: 32 × 10 m, origem 74 · 6, girada para o norte; a entrada na parede sul em x 74, a
porta na parede oeste em z 3, as duas a +7,3). O pátio fica a **+5,05**: ainda o 2º andar no mapa (a aba sai da altura do chão, da entrada e da porta;
a +5,0 ou menos ele viraria térreo e encostaria na Casa Escreve no mapa). O furo cai em (52, 4) no plano, local (-22, -2), **no terraço**: um andar
acima da lousa e a 3 m dela, com a parede de arrimo no meio. `--checar` limpo; no jogo, `__mdd.skyHoles()` dá a s4, a s7 e a s11 em três cantos de
um quadrado de 32,000 m (a s14 fecha o quarto). A varanda avança sobre o volume do salão (a s18): no mapa a sala encosta nele de propósito (`planta.md`
§9). `doorZ` fica na ponta da varanda: o motor acha a sala do jogador entre a frente e o `doorZ`, e na varanda ele caía no Arquivo.

**O salão de pesos, visto daqui (cenário provisório da s18; `buildHall`, tudo `noPlan`).** Um poço de cantaria de 28 m do fundo ao teto, com uma
cornija a cada andar da espiral (lê-se a fundura contando as faixas), três vigas de ferro no teto e duas **correntes de carga** com gancho e um
**lampião** cada (uma alta, na linha do olho de quem entra; a outra funda, vista da varanda): a luz flutuando no vazio é o que mostra que ele é fundo.
Nas paredes, as **portas da espiral** na altura do chão de cada sala (s12 a oeste a +2, s13 ao norte a -2, s14 e s15 a leste a -6 e -8, a **s16 ao
sul, embaixo do Mirante, sem título**: o Escrivão o escreve na s15, `HISTORIA.md` F2), cada uma com um balcãozinho de parapeito cheio, uma tocha e
o título a giz em cima, ilegível daqui (traços tortos que não formam glifo); as **grades** da s17 e da s5 rente ao fundo; e lá embaixo a **Balança
Grande** (pedra e bronze, a do mural) entre duas tochas, num **chão aceso pintado em pontilhado** (não somado: a poça de luz somada, vista de 25 m,
caía nos vermelhos da paleta e lia como brasa ou sangue; e a luz de verdade lá embaixo perde a disputa com as chamas de perto, `updateLights`). Um
morcego cruza o alto de vez em quando; névoa rala no fundo. **Quando a s18 existir:** este bloco sai e a sala ganha `views: [{ room: 'A Balança
Grande', box }]` (a boca da borda), como a grade do Arquivo Alto; as portas e os balcões ficam como referência para quem fizer as salas 12 a 17.

**A lousa velha (o desenho da C8).** As três **traves** de ferro em I, uma em cima de cada fileira, com o fundo em `C8_GEO.corda` acima do pátio,
penduradas por tirantes nas vigas do teto (o teto do pátio fica a 6,95 m; a trave é o teto das cordas). Em cada olhal, uma corda até o grupo dela: a
pedra aferida com o estribo (a família da s5) ou a barra de ferro liso com a orelha e a argola no meio. `setGroup` anda com o grupo, encurta a corda
quando a Casa puxa de volta, escurece a corda que queima (com a chama no olhal), clareia a corda sob a mira e deixa o toco queimado preso na trave
depois da queda; no teto, em cima de cada corda, a fuligem velha de quem queimou antes. Pendurados, os grupos ficam fora da colisão (acima da
cabeça; caídos, as caixas são as do módulo). O gancho: `cell(i)` com a fileira 0 a oeste (a de lá, para quem olha do parapeito) e a coluna 0 ao sul
(a esquerda dele); `chalkFloor` = o chão do pátio; as rachaduras frias na cabeceira da lousa, no eixo, fora da grade; o nicho da gema na face do
arrimo do terraço, perto do canto noroeste da lousa.

**A pista.** Na capa do **parapeito de pedra** da galeria (0,92 m: por cima dele a lousa inteira se vê, de 23° a 40° abaixo do olho), no eixo da
lousa, onde quem olha encosta as mãos: duas barras e um ponto em giz, na disposição de CONTAR, as barras apontando para a lousa, e um toco de giz
gasto ao lado. Giz **sem luz** (como o pó de giz da s10), acompanhando a luz geral da Casa: iluminado, com o Fogo na mão, o ponto virava um
quadradinho laranja (brasa, §138); sem luz própria, ele não aparece aceso no escuro, que é o lugar da cal. Nenhum outro risco de contagem na sala (os
rastros da entrada são duas velas, não riscos na parede).

**O mural e a p24.** O achado de PENA (`achadoRelief('pena')`) na parede oeste do terraço, no fim da passarela: quem anda pela passarela tem o mural
de frente, o facho frio do furo à direita e a porta logo depois. Os rótulos talhados embaixo de cada parte (a ficha de `textos.md` §4): **PENA**
embaixo do prato da esquerda, **IGUAL** embaixo do fiel, **CRIME** embaixo do da direita, sem marca (o item 8 do narrador, rótulos ou a frase
inteira, segue aberto). O mural fica na **luz fria do furo**, sem tocha perto: na luz da tocha a cal da tábua pegava o laranja e lia quase dourada (a
cor da escrita acesa); `tone` 0,42. O **nicho da p24** na parede sul, perto do mural (vazio até a folha existir em `herpages.ts`, com a vela gasta;
pegar a folha só com os pés no terraço).

**Os pés.** A entrada, a varanda (opcional), a galeria para o oeste ao longo dos bancos, a passarela (o pátio embaixo, à direita, pela guarda de
ferro), o terraço, a porta. O pátio é desvio (a C8, camada 2). O pé da escada fica a 4,3 m da parede norte, virado para ela, com a lousa à esquerda.
Desgaste no caminho de quem passou e no parapeito onde se olhava; o alto da Casa é **seco** (o chão do Arquivo); a única água é a chuva do furo (poça,
encharcado, limo, uma gota).

**Testes.** tsc, build, todos os `tools/verify_*.mjs` e o `verify_i18n`; `planta_cap2.py --checar` limpo; `verify_colisao --sala 36` e
`--resolvidas`: zero buracos (e a s10, com a porta agora ligada ao corredor, também). Andando com W: a varanda para na guarda e no portão, os
parapeitos seguram, a escada desce e sobe, a lousa e o arrimo do terraço seguram, e a porta do terraço fecha a demonstração. A C8 testada com as
cordas 0-1 e 6-7 queimadas (as pedras caem e ficam; `__c8()`); a solução inteira, o enigmista (§138). Capturas PC 1280 × 720 e celular 844 × 390.

**Para depois.** (1) A `accentLight` (a luz da câmera, na cor da face) ainda esquenta a pedra clara de perto em todas as salas (a borda da capa do
parapeito fica laranja com o Fogo na mão): a proposta do §138 (a luz mais perto do olho, ou mais fraca de perto) é do motor e mexe em todas. (2) O
risco de giz some em cima das placas (§138): só os vãos guardam o traço. (3) A s12 começa a +7,3; o pátio já desce 2,25 m, e a espiral pode
continuar descendo dentro da s12.

**[narrador] Os textos (30/11).** A legenda «Bancos virados para o vazio.» / «Benches facing the void.» / «Bancos de cara al vacío.» (no lugar de
«Lá embaixo, o salão inteiro.», que dizia o que a tela já mostra). O nome em inglês «The Lookout over the Weights» (era «The Weights Lookout»); o
espanhol fica. A **p24** entrou em `herpages.ts` (só com `CAP2`; o nicho já a mostra): «Lá embaixo, uma balança. Num prato cabe uma pessoa.» /
«Acho que aqui se pesa o que a gente fez. Não sei o que põem no outro prato.», força 0, com um erro leve que o mural ao lado responde
(`textos.md` §1). A legenda da C8 («O peso e o giz escreveram alguma coisa.») fica: é a família da C1 e da C7 («As tochas escreveram alguma
coisa.»), e "o peso" é o mesmo sujeito do erro da s5. Sem pensamento ao entrar (respiro). O item 8 (rótulos ou frase no mural) segue com o
Pedro; a recomendação é só rótulos (`textos.md` §7). **[cenógrafo]** a Balança Grande da s18 tem de manter pratos onde caiba uma pessoa (a p24 diz).

## 138. A constelação C8 do Mirante dos Pesos, e as três notas do Arquivo Alto (`?cap2=1`; enigmista)

> Escrita junto com a sala 11 do cenógrafo (§137, `rooms/c2mirante.ts`): a regra é daqui, o desenho é de lá, e os dois só se falam pelo gancho.
> **A C8 desta seção (as pedras nas cordas) saiu do jogo em 05/12: a C8 de hoje é a do §156** (a lona, a capa polida, as placas que travam).

**A C8** (`src/scene/c8.ts`, `makeC8`; a geometria no bloco `C8_GEO`, em JSON puro, que `tools/verify_c2_constelacoes.mjs` LÊ; a solução no
`PUZZLES.md`, Sala 36). A ficha da s11 (`docs/cap2/puzzles.md` §3.2) com uma mudança: as cordas. A ficha pendurava uma pedra sozinha no 3 e no 4
e, ao mesmo tempo, a barra 3-4 (duas coisas em cima da mesma placa) e deixava o 5 sem nada, e a casa vazia entregava o lugar do dado. Agora
pende **uma coisa só em cima de cada placa**: as barras 0-1, 3-4 e 6-7 e as pedras sozinhas 2, 5 e 8. O 5 tem pedra, e o dado vai embaixo dela
(a torção da s5: o dado é o último ponto, embaixo da pedra que não é dele). Continua um jeito só (640 combinações de cordas e placa do dado), e
cada isca é um hábito: a barra 3-4 (encher a coluna), a pedra do 5 (fazer o ponto sozinho de pedra), a 2 e a 8.
- **O módulo faz** as nove placas (as do motor, `makePlate`), as cordas (o Fogo queima a corda que toca, com a mira `fireAim`, a ajuda
  `fireNear`, a trava «só a mirada» e um toque por arremesso, conferido também a cada passo da física pelo `probe` no `clampDie` da sala), as
  pedras caindo e as caixas delas, a leitura (as placas afundadas e o giz do chão), a Casa repondo as pedras quando o dado de Peso sai de uma placa
  sem leitura (~4 s), o braseiro que sobe e o nicho (gema `c8`, em `story/gems.ts`). **A sala faz** o desenho das pedras, das barras, das cordas e
  da trave (`setGroup`, com o estado, a queda, a queima e a mira), o chão da lousa (`chalkFloor`), a pista e o lugar do braseiro e do nicho.
- **O giz que a Casa lê** (novo no motor; a s13 vai usar o mesmo): em cada vão entre duas placas vizinhas (12 retos, 8 diagonais) a Casa olha
  cinco pontos (quatro nas diagonais, fora do cruzamento); o vão conta se o giz passa a menos de 28 cm de todos. A linha do glifo (0-6) é a soma
  dos vãos (0-3 e 3-6), com a placa do meio EM CIMA. O verificador risca à mão (riscos tremidos de até ~26 cm fora da reta, 1500 vezes): lê certo
  sempre; um risco num vão nunca acende outro; um pedaço solto no meio do vão não conta.
- **O alcance, com o arremesso do motor:** o arco baixo do motor (`arcTo`) não chega a um ponto alto da corda a 3 m (a 3,2 m de altura, só até
  ~2 m); o dado saía reto e passava por baixo dela (visto no jogo). Por isso a mira de uma corda, em qualquer altura dela, manda o dado ao **pé** da
  corda, logo acima do olhal: pelo arco, de todo lugar a até 3 m (até ~3,2 m), sem acertar a altura; de pé no meio da lousa, as seis. Posicionar na
  placa 5 de fora (1,95 m de mira) ou da placa 8; as duas colunas se riscam de um lugar só (2,2 m).
- **Conferida no jogo** (servidor próprio na 5351; PC 1280 × 720): na sala do cenógrafo, a solução inteira (arremessos de Fogo de verdade, o giz
  pelo pincel do motor, o dado posicionado, o braseiro, o nicho, a gema); numa sala de teste à parte (apagada depois), os dois hábitos (nada; ao
  recolher o dado, a Casa repõe as pedras e o giz fica). `verify_colisao --sala 36`, também resolvida: sem buracos. A régua: respiro (segredo de
  camada 2), mais pesado que a C7 (três ferramentas).
- **[cenógrafo]** (1) o risco de giz some em cima das placas (elas não são superfície de giz; o chão embaixo delas é, e fica escondido pela laje):
  a coluna riscada aparece em pedaços, só nos vãos. Não muda a leitura (a Casa só olha os vãos); se quiser a linha inteira, a laje das placas 3 e 4
  teria de aceitar giz. (2) Com o Fogo na mão, de pé no parapeito, o PONTO da pista vira um quadradinho laranja aceso (a `accentLight`, abaixo): lê
  como brasa. Do celular, também. Vale o tratamento do pó de giz da s10 (cinza frio, que não pega o laranja).

**As três notas do §136.1:**
1. **A grade no chão do Arquivo** (na frente do prato da direita): **não muda.** Conferida no jogo (PC e celular), do lugar de leitura e de longe:
   é ferro escuro em xadrez, rente ao chão, sem moldura e sem a textura da placa; o alvo forte é a bacia da direita, clara, 50 cm atrás dela. O
   dado de Peso posicionado nela fica parado em cima, não pesa nada (a balança não muda) e volta para a mão: não há estado errado nem punição, e a
   resposta é imediata. Também não atravessa: ninguém perde o dado lá embaixo.
2. **A `accentLight`** (a luz presa à câmera, na cor da face): ela fica 60 cm à frente do olho, junto do dado da mão, com queda pelo quadrado da
   distância; a menos de ~1 m de uma parede ela vence as tochas (na tábua do ensino da s10, a 0,9 m, a pedra clara fica laranja de chapa e o VOCÊ
   ACENDER esfregado some no laranja; sem ela, a tábua é cinza e o giz se lê). **Feito** (`scene.ts`, `accentK`): com o giz na mão ela baixa a um
   quarto, em ~0,2 s (o dado foi para a outra mão; a cor da face não é a ferramenta). **Fica para o cenógrafo** (mexe na arte de todas as salas): com
   o Fogo na mão, de perto, a pedra clara e o giz pegam o laranja (o ponto da pista da C8 vira brasa; uma frase apagada de perto puxa para o
   dourado). Proposta: a luz mais perto do olho (no lugar de 60 cm à frente) ou mais fraca de perto.
3. **A s9 enquanto se está no Arquivo:** **era real, e foi corrigido** (`scene.ts`, `applyActive`). A vizinha da lista sem passagem não conta mais
   como ativa: entre uma sala de entrada ligada (`linkedEntry`) e a anterior, nem a anterior entra da sala ligada, nem o contrário. Medido no jogo,
   do Arquivo: a s9 era desenhada sempre (142 malhas, ~14 mil triângulos e 3 a 7 desenhos a mais) e, pior, as lamparinas dela tomavam **2 a 4 das 12
   luzes reais** e iluminavam o Arquivo através da parede. Depois: a s9 sai das ativas e as luzes ficam com o Arquivo, a Biblioteca e a Balança. A
   s9 volta a ser ativa pela Biblioteca (a passagem), e da s9 o Arquivo não se vê (a porta alta fica a 21 m do vão alto, na mesma parede).
   (Custo do `update` da s9: desprezível, ~0,02 ms.)

## 139. A sala 12 do capítulo 2: A Lacuna, o giz escreve o nome (`?cap2=1`; enigmista)

**A sala** (`src/scene/rooms/c2lacuna.ts`; ficha s12 em `docs/cap2/puzzles.md`, 3ª rodada; nível 7; `tools/verify_c2_lacuna.mjs`, reescrito: ele
LÊ o bloco `SALA` da sala e USA o mesmo leitor de giz do jogo; a solução no `PUZZLES.md`, Sala 37). A 1ª ordem que o jogador completa:
«PEGAR PEDRA ▢ E PEDRA ▢ CONFIRMADO». O giz escreve nas casas; o Fogo acende a frase; acesa, a Casa faz o que ela diz: em cada casa, se o glifo
nomeia **exatamente uma** pedra da balança, o gancho em cima dela a ergue (ela deixa de pesar). A balança é a da s7 (`pesoRoberval.ts`, travada).
Solução: escrever TRÊS e CINCO (os dois GRANDES, pelo nome), acender, queimar a corda da pequena da direita, o dado de Peso na direita.

- **Onde fica:** S[112] em `planta_cap2.py`, agora uma `Room` de verdade (`Room(112, 'N', 43.5, -6)`): o retângulo da planta aprovada, sem mudar
  nada (37–50 × -24–-4, 13 × 20 m), girada para o norte. A entrada na parede sul, no ALTO (+7,3: o corredor do terraço do Mirante, §137, chega
  em L); a porta no fundo (norte), no chão (+2), para a s13. A espiral desce dentro da sala, como o cenógrafo previu: a **galeria** da entrada
  (3,6 m de fundo, com parapeito) e a **escada** da parede leste (30 degraus de 18 cm, 30°). No jogo, y = 0 é o chão do puzzle e a entrada fica em
  `entranceY` 5,3. O teto a +11,5. Sem furo. `--checar` limpo; o quadrado da face 4 segue exato; as duas imagens da planta foram refeitas.
- **A 3ª rodada da ficha (o que mudou para caber no motor e se ler):**
  - **Os nomes das GRANDES passaram a TRÊS e CINCO** (a ficha tinha UM e QUATRO). GRANDE é o glifo QUATRO com as duas laterais, e PEQUENO é o UM com
    elas: com as GRANDES chamadas UM e QUATRO, quem escrevesse GRANDE ou PEQUENO e esquecesse as laterais ergueria uma GRANDE por acaso. Agora quem
    esquece a moldura ergue uma PEQUENA com aquele nome talhado: vê o que escreveu, e ninguém acerta sem ler.
  - **A corda da direita não tem mais frase** («ACENDER UM» saiu): com a regra do número depois da coisa, ela leria «acender o UM», e há uma
    pedra chamada UM. A pequena da corda não tem nome (não é das pedras da ordem).
  - **A Casa ergue por GANCHOS** (o pórtico de ferro em cima da balança; um gancho parado 30 cm acima de cada olhal, com o prato no alto do curso
    ainda sobram 10 cm): nada flutua (§1.4, item 6) e a pedra no prato pesa à vista (o gancho não a toca).
  - **O erro de GRANDE mostra o porquê sem pesar:** os ganchos das pedras que respondem à palavra estremecem (dois para GRANDE, três para PEQUENO) e
    o giz daquela casa some num pó. Um nome que ninguém tem, ou um glifo com linhas, só some.
  - **A demonstração** (nova, no alto da escada): «PEGAR PEDRA [PEQUENO] CONFIRMADO», o PEQUENO a giz velho de alguém, e uma pedra pequena sem nome
    sozinha num pedestal. Acesa, a Casa a ergue: ensina o «escrever e acender» e a palavra que vale quando há uma só; embaixo, com duas GRANDES e
    três PEQUENAS, o mesmo PEQUENO é recusado (a torção). Ela não ensina o nome: isso é o puzzle.
  - **Mudar o giz de uma casa com a frase acesa apaga a frase** e devolve as pedras ao prato: a ordem é o que está escrito. Acender de novo relê
    tudo. Resolvida, a ordem de baixo fica.
  - **A frase inteira é o alvo do Fogo** (a gramática do capítulo 1, `fire.ts`): encostar em qualquer parte dela, ou pousar o dado na cuba do
    soquete, a acende; a luz corre parte por parte (as palavras talhadas são frases acendíveis, `burnline.ts`) e lê cada casa quando chega nela. A
    escrita espera a cena do dado queimando terminar.
  - **As casas são ardósias** (pedra polida escura, 56 cm: 1,7 vezes uma palavra talhada): o giz branco se lê nelas de longe; aceita, a casa doura
    por baixo do giz, que continua legível.
- **A Casa lê o giz** (`src/scene/gizLer.js`, JavaScript puro, com os tipos em `gizLer.d.ts`: o jogo e o verificador usam o mesmo arquivo): os
  pontinhos de giz da casa, na ordem em que o motor os pôs, viram peças (seguidos no mesmo risco, a menos de 4,5 cm, ou encostados, a menos de
  3 cm); cada peça é um ponto, uma lateral de pé (com os pontos que encostaram nela separados) ou um risco; com qualquer risco não é nome; os
  pontos vão para a grade 3×3 pelo desenho deles mesmos (do tamanho que a mão escreveu) e, se não der palavra, pela casa inteira; com as duas
  laterais, pela grade delas, e os pontos têm de ficar por dentro, com folga (os pontos do verbo ABRIR ficam NAS linhas dele). O conjunto é
  procurado no léxico (os glifos só de pontos, com ou sem as laterais). DOIS e TRÊS na outra diagonal valem o mesmo.
- **O motor** (edições pontuais): `ctx.chalk.clear(superfície)` (`types.ts`, `scene.ts`, `Chalk.clearOn` em `chalk.ts`): a Casa apaga o giz de uma
  superfície só (o boato da casa; o escuro do erro).
- **O fim da demonstração** passou para a porta da Lacuna (a última sala da lista: `exitReached`, pela porta do fundo, depois de a Casa aceitar).

**A prova** (`verify_c2_lacuna.mjs`, OK): uma resposta entre 420 (14 escritas possíveis em cada casa, a corda, o lado do dado; 64 estados
diferentes na balança); sem a corda, sem o dado ou com o dado na esquerda, nenhuma; sem a regra do «uma só», 16; os hábitos fecham (o número como
peso: contradição; DOIS e DOIS: sobe uma PEQUENA; GRANDE/PEQUENO: os ganchos estremecem; sem as laterais: sobe uma PEQUENA com o nome); todo erro
pende (63 de 63 para a esquerda). **A leitura do giz** com a mão simulada como o motor risca (de 2 a 4 cm entre pontinhos, conforme a pressa; um
toque, um rabisco ou uma bolinha por ponto; tremida, pequena, num canto; metade espelhada), 1500 vezes cada: TRÊS e CINCO certos em 99,4% a 100%,
UM, DOIS e QUATRO em 100%, nenhum lido como o nome de outra pedra; 12 glifos com linhas ou moldura de coisa, 400 vezes cada: nenhum vira palavra.
**A geometria** (o arremesso do motor, a ajuda de mira, passos de 1/120 s, o quique nas caixas): a corda queima de 168 lugares na frente da
balança e do lugar de leitura; a frase acende de toda a faixa atrás da balança (de onde se escreve; da frente, a 5 m, o arco baixo bate na
cartela e nas pedras: acende-se de perto); os nomes (8 px no celular) e a frase (8,7 px) se leem do lugar de leitura, e a linha do olho até a
frase passa por cima das pedras paradas e por baixo das erguidas; do parapeito da galeria se vê o puzzle inteiro de cima. **O custo:** ao acaso
~32 tentativas de ~27 s (~15 min, cada uma com o escuro e o giz apagado); usando o lado do erro como medidor, ~17 (~8 min); testar nomes é de
graça e só mostra o que está talhado; quem lê, 1. **A régua:** 7 (a ficha): a 1ª vez que o giz escreve para a Casa ler, a gramática do nome
(a s7 a apresentou, a s12 a firma, a s14 traz a quantidade), três camadas (o nome, a conta, a corda) e a primeira impressão engana (GRANDE, o
número como peso); mais pesada que a s10.

**Conferida no jogo** (servidor próprio na 5367, desligado no fim; PC 1280 × 720 e celular deitado 844 × 390, com toque): do corredor do Mirante
à galeria a pé; a escada até o chão; a demonstração acesa por arremesso; a solução inteira com o giz pelo pincel do motor (`__mdd.stroke`), a frase
e a corda por arremessos de Fogo de verdade, o dado de Peso posicionado na direita; o soquete por posicionar; o erro GRANDE + DOIS (os ganchos das
GRANDES estremecem, o giz some, sobe a PEQUENA «DOIS», pende para a esquerda, o escuro repõe e apaga o giz); a porta e o fim da demonstração.
`verify_colisao --sala 37` e `--sala 36`, também com `--resolvidas`: zero buracos.

**Para os outros:**
- **[cenógrafo]** a arte inteira (hoje é o funcional legível, tema `umida`): a sala alta como o corte da espiral (a galeria, a escada, o vão de
  9,5 m); o pórtico, os ganchos e as correntes (a corrente esticada estica os elos); as pedras aferidas com os nomes (eles pegam o laranja das
  tochas); a estela, as ardósias e a cuba do soquete; a demonstração e o giz velho dela; a luz (a cartela da balança tapa o meio da estela de quem
  lê da frente; as tochas da estela). Da entrada, o parapeito de pedra tapa o chão: o puzzle se vê de cima só encostado nele (uma guarda de ferro,
  como a da varanda do Mirante, mostraria de mais longe).
- **[narrador] feito (30/11, `docs/cap2/textos.md` §3, «A Lacuna»):** o nome «A Lacuna» / «The Gap» / «El Hueco» ("La Laguna" lia lagoa); a
  legenda «Os ganchos esperam.» / «The hooks are waiting.» / «Los ganchos esperan.» («Falta o nome.» entregava a virada); o título dos autos NOME
  (bate); as duas frases ficam como estão (a qualidade no lugar do nome, anotada no `LINGUA.md`); a legenda do erro é a de sempre; sem pensamento.
- **[enigmista]** a folha **p25** (o segredo de giz da ficha) não foi feita: a ficha a punha aqui com uma pedra chamada UM sozinha num nicho, e
  hoje UM é o nome de uma pedra da balança (a regra do «uma só» ficaria ambígua para quem lê com cuidado) e a pedra sozinha sem nome virou a
  demonstração. Proposta: a p25 vai para a s13 ou a s14 (onde o `textos.md` também a admite), com a mesma gramática e um nome que não se repete.
  **Decidido (narrador, 30/11): a s13**, na parede da entrada, por dentro (`textos.md` §1, a folha pronta para ligar).
- **[Pedro]** O fim da demonstração com `?cap2=1` agora é a porta da Lacuna. A pergunta q12 (CRIME) fica no corredor depois dela, como pedido.

### 139.1. A arte da Lacuna, e duas mudanças do motor: a luz da face e o dado da mão olhando para baixo (cenógrafo)

**A intenção.** A Lacuna era a **sala de içar**: quem ditava escrevia a ordem na estela, a Casa içava as pedras nomeadas pelo pórtico, e quem
conferia assistia da galeria. Verga, não arco (o capítulo 2). O foco é a frase e os nomes; o resto é pedra no escuro. Nada do puzzle mudou: o bloco
`SALA`, as pedras, os ganchos, a balança, as casas, a estela (o corpo, a frase e o soquete), a corda, a demonstração e a porta ficaram onde estavam,
com as mesmas caixas.
- **A galeria:** o parapeito de pedra de 1 m virou a **guarda de ferro** da varanda do Mirante (meio-fio baixo de pedra, montantes, balaústres a cada
  32 cm, corrimão, sem a travessa do meio). Da entrada, entre os balaústres, já se veem a estela, o pórtico e as pedras penduradas; debruçado, o olho
  passa por cima do corrimão. O dado (44 cm) não passa entre os balaústres: a caixa de antes continua valendo. Um **banco** de pedra de quem assistia,
  a oeste da entrada.
- **O pórtico é de ferro:** colunas de miolo escuro com cantoneiras claras, em sapatas de pedra com chapa e parafusos; a viga em I (abas claras, alma
  escura com rebites); duas mãos-francesas por dentro dos cantos (a da UM fica a 15 cm da corrente dela). As caixas do pórtico são as de antes (mais
  as das mãos-francesas).
- **As correntes dos ganchos têm elos de tamanho fixo** (pedido do enigmista): cada gancho leva uma corrente de 2,6 m e mostra só os elos que cabem
  até a viga (`setDrawRange`); o de cima entra na alma da viga, como se a Casa recolhesse a corrente. Na demonstração, a corrente entra numa caixa de
  roldana na ponta do braço. (Antes a corrente era esticada pela escala, e os elos esticavam junto.)
- **A arquitetura:** três **vigas de pedra** atravessam o alto em mísulas (a do meio rachou e levou um estribo); embaixo da galeria, três
  **lesenas** e cinco mísulas seguram a cornija da borda (a parede de 5 m que se vê ao voltar da estela deixa de ser lisa). A **estela** virou
  monumento: um pilarete de pedra lavrada em cada ponta e a cimalha em dois degraus, com as duas argolas por onde foi içada. Nada na frente da faixa
  da frase; teias no alto dos cantos.
- **A luz:** um **lampião** pende da viga do meio, em cima da faixa de escrever (x da frase, z -9,95, a chama a ~3,55 m: 1,9 m da frase e acima
  dela). Ele ilumina a estela de frente, atrás do pórtico e da cartela, que ficam na frente dele (as sombras deles caem para o outro lado). A luz é
  um quente **pálido** (`0xffd0a0`), não o laranja das tochas: de perto, o marfim da frase apagada continua marfim e não puxa para o dourado da
  acesa (testado com o laranja: as casas e os glifos ficavam cor de âmbar). A tocha da parede oeste atrás da estela saiu (o lampião faz o papel
  dela; a porta tem as duas dela). A luz fria de cima da balança ficou.
- **Tirado depois de testar:** a poça de luz do lampião no chão (o laranja somado na pedra escura virava manchas vermelhas perto da balança, que leem
  como brasa) e o pó de giz embaixo das casas e no pé da estela (com a luz quente, os pontinhos cinza viravam pontinhos âmbar: brasa de novo).
- **A cartela «tapa o meio da estela» (nota do §139):** medido e conferido em captura, do lugar de leitura (-1, -6,4) e de toda a frente da balança:
  o alto do garfo do fiel (1,43 m) fica 8,6 cm abaixo da linha do olho até a borda de baixo das casas, e os glifos (1,57 a 1,83 m) ficam 15 cm ou
  mais acima dela. A cartela e o garfo cobrem a pedra embaixo da frase, não a frase. O quadrado laranja no meio da estela na captura `04_leitura`
  do enigmista é o **fantasma do posicionar** (com o Fogo na mão, mirando além de 3,2 m), não a cartela. Mexer na cartela pede mudar o bloco
  `SALA` (a altura dela) e o `pesoRoberval.ts` (o garfo, das s7 e s10), e mover o lugar de leitura também é do `SALA`: nada disso foi feito. Um
  degrau de leitura (o olho 15 cm mais alto) foi considerado e **descartado**: uma laje baixa e quadrada no chão, na frente da balança, num capítulo
  de placas de pressão, leria como placa. O que mudou foi a luz: a estela, antes acesa por trás (as tochas do fundo) e de lado, agora é acesa de frente.
- **Da galeria**, a viga do pórtico (3,0 a 3,3 m) cruza a metade de cima da frase para quem olha do corrimão (a linha do olho até o alto das casas
  passa a 3,1 m na viga). Não é preciso ler a frase de lá (o verificador só pede que ela se veja); fica anotado.

**O motor (as duas mudanças valem para todas as salas):**
1. **A luz da face** (`accentLight`, `scene.ts`; a proposta do §138): a luz saiu de 60 cm à frente do olho para junto dele (15 cm à direita, 12 abaixo,
   12 à frente), um pouco mais forte (6, era 5) para o tingido a 3 m quase não mudar, e **mais fraca de perto** (`accentNear`): pela distância do que
   está na mira (a mesma conta do fantasma do posicionar), ela cai com o quadrado da distância abaixo de 1,3 m, até 35%. Com o giz na mão continua a
   um quarto (§138). Comparado em captura no capítulo 1, antes e depois, com o Fogo na mão: a 1 m da lousa de lampiões do Confirma, a pedra deixou de
   ficar laranja de chapa e os quadrados da lousa voltaram ao creme; a 3 m da frase do Confirma e a 2 m do braseiro da Lousa, igual; a parede
   iluminada por tocha, igual. A cal só aparece no escuro, em que a luz da face já caía a 8% (`lightScale`): não muda.
2. **O dado da mão olhando para baixo** (a saída do §131 para o canto do 8 da s6 no celular): de 20° para baixo ele começa a baixar, até **um terço
   da altura dele** a 45° ou mais (suave, `dieLow`). Só no jogo: nas cenas, no título e no carregamento, não. No celular, do corrimão da Lacuna olhando
   o prato da direita, o prato e o lugar do dado ficam livres.

**Testes:** `tsc`, `npm run build`, todos os `tools/verify_*.mjs` (OK, inclusive `verify_c2_lacuna`), `verify_colisao --sala 37` e `--resolvidas`
(zero buracos; o chão alcançado caiu de 19019 para 18788 casas de 10 cm: as lesenas, os pilaretes e o banco) e `--sala 36`. No navegador (servidor
próprio, PC 1280 × 720 e celular deitado 844 × 390): a solução inteira com o giz do motor e arremessos de Fogo de verdade (a demonstração, a frase,
a corda; o dado de Peso posicionado na direita; a porta), e um passeio com W da entrada ao alto da escada, a escada, a faixa da estela, a volta
pela esquerda da balança até o lugar de leitura e a porta.

## 140. A sala 13 do capítulo 2: A Lousa de Giz, o centro que começa afundado (`?cap2=1`; enigmista)

**A sala** (`src/scene/rooms/c2lousagiz.ts`; ficha s13 em `docs/cap2/puzzles.md`, 2ª rodada; nível 7; `tools/verify_c2_lousa_giz.mjs`, que LÊ o bloco
`SALA` da sala; a solução no `PUZZLES.md`, Sala 38). Escrever o verbo JULGAR no chão: a grade de placas da s5 (placa afundada = ponto; o Fogo
queima a corda e a pedra cai) e o giz que a Casa lê no chão entre as placas (a regra da C8, o mesmo código: `C8_GAPS`, `unitGaps` e os pontos de
leitura de cada vão). «ACENDER DOIS» no quadro, os dois soquetes, a cópia ao vivo (agora com os riscos), o modelo JULGAR.
- **Por que mudou (o pedido: mais difícil que a C8 e não repetida).** A ficha da s13 virou a regra da C8, que entrou antes no jogo (queimar duas
  barras, o dado embaixo da pedra que não é dele, o giz por cima das placas que ficam em cima). A s13 ganhou o que nenhuma das duas tem: **tirar um
  ponto**. O centro começa afundado por um GRANDE preso à corrente de uma roda (a da s3, `makeRoda`: o mais pesado desce; IGUAL, fica onde está),
  que desce até um cesto em cima da placa 3, com um PEQUENO dentro; em cima do cesto, uma PEQUENA numa corda. Para o centro ficar vazio, o cesto tem
  de ficar embaixo **sem o dado**: queimar a pequena (2 = 2, IGUAL, nada mexe), o dado no cesto (desce), recolher (IGUAL, fica). O cesto embaixo é o
  ponto 3; sobram uma corda (a barra 5-7) e o dado (a placa 1). A cruz MAIS da ficha deixa de ser uma isca entre outras e vira o estado em que a sala
  começa: o hábito da s5 e da C8 (completar os braços, o dado no 3 embaixo do cesto) escreve a cruz com o ponto do meio, e a cópia a mostra ao lado
  do modelo, que não tem. Três ferramentas, quatro camadas (o centro vazio, o IGUAL que segura, a conta de três braços com uma corda e o dado, a cruz a
  giz), e a primeira impressão engana: 7, mais pesada que a s12.
- **Decisões de detalhe (pela recomendação, regra do Pedro):** (1) a Casa só lê com o dado de Peso numa **placa livre** (a regra da s5): no cesto ou
  em cima do centro, não. Sem isso haveria duas respostas (o dado no cesto como ponto 3). (2) **O giz fica** depois do erro (é dele, como na C8): o
  escuro repõe as pedras, a roda e as cordas, e o giz certo não precisa ser refeito a cada tentativa (punir com tempo não ensina). (3) **O IGUAL da
  roda acende** quando os dois lados pesam o mesmo e ela está parada (a pequena no cesto: acende e nada mexe; é o que ensina). (4) Recolher o dado
  com o cesto ainda descendo o deixa no meio (IGUAL fica onde está, a s3): o cesto fica no ar, a cópia não mostra o 3, e põe-se o dado de novo.
  (5) O quadro fica **à direita da porta** e o relevo à esquerda: no celular, a corrente do centro tapava a cópia de quem olha da grade.
- **Onde fica:** S[113] em `planta_cap2.py`, agora uma `Room` de verdade (`Room(113, 'E', 58, -36)`): o retângulo da planta aprovada, sem mudar
  (56–80 × -44–-30, 24 × 14 m), girada para o leste; entrada no oeste e porta no leste, as duas em z -36. **O chão da grade fica a -2, como a planta;
  a entrada, não:** o corredor 12→13 do motor é plano e chega na altura da porta da Lacuna (+2), então a sala entra numa galeria a +2 e desce 4 m
  por dentro, pela escada da parede sul (22 degraus; a espiral, como na s12). O teto da planta subiu de +2,5 para +5,5 (7,5 m acima da grade; nada em
  cima). `--checar` limpo, o quadrado da face 4 segue exato, as duas imagens da planta refeitas. No jogo, y = 0 é o chão da grade e a entrada fica em
  `entranceY` 4. Sem furo.
- **O motor:** nada novo. `makeRoda`, `rodaWheel`, `rodaChain` (s3), `makePlate` (s5), `makeLivePanel` com linhas, `achadoRelief('julgar')`, `lerGlifo`
  (s12, para a p25), `makeGemNiche` (a folha). De `c2lousapedra.ts` passaram a ser exportados `Parts`, `paleStone`, `barIron`, `ropeMat0`, `slateMat`,
  `sootMat` e `holeMat` (as pedras e o quadro são os da s5). O Fogo queima a corda quando encosta nela **ou no ferro e na pedra** que ela segura, a
  cada passo da física (`clampDie`, a regra da s8); a mira de uma corda manda o dado ao pé dela (a da C8); o escuro só com o jogador na sala
  (`ctx.here()`); depois do erro, o dado volta para a mão antes de qualquer leitura nova.
- **A folha p25** (o segredo da ficha 3.5, que o narrador passou para a s13; o texto já estava pronto em `textos.md` §1 e entrou em `herpages.ts`
  depois da p24): na galeria, na parede da entrada, à esquerda do batente, «PEGAR PEDRA ▢ CONFIRMADO» com a casa manchada de giz velho, a pedra
  PEQUENA «UM» numa plaquinha num pedestal, com o gancho num braço de ferro, e o nicho da folha. UM (ou PEQUENO) e acender: o gancho ergue a pedra, a
  plaquinha sobe e o nicho abre. A 15,7 m da grade e na parede oposta à do relevo de JULGAR.

**A prova** (`verify_c2_lousa_giz.mjs`, OK): uma resposta entre 167 finais diferentes (2016 sequências de queimar, pôr o dado no cesto e tirar, e
onde ele fica); cada peça é necessária (o IGUAL que fica, a regra da placa livre, as duas cordas, o PEQUENO que já está no cesto, a pequena de cima,
o giz: os pontos 1, 3, 5, 7 são cinco palavras); as armadilhas fecham (a cruz MAIS, o hábito da s5, o dado no cesto como contrapeso, o fogo sozinho);
a cruz riscada à mão lê certo 1500 de 1500; o alcance com o arremesso do motor e a roda como obstáculo de verdade; a p25 opcional e sem interferir
(UM lido 100%, nenhuma leitura que abra outra coisa). **O custo:** ao acaso ~84 tentativas de ~16 s (~23 min, cada uma com o escuro); sem o cesto,
nunca; quem lê, 1.

**Conferida no jogo** (servidor próprio na 5377, desligado no fim; PC 1280 × 720 e celular deitado 844 × 390): da porta da Lacuna pelo corredor
até a galeria e a escada abaixo, a pé (W); a solução inteira com arremessos de Fogo de verdade, o dado de Peso posicionado no cesto e recolhido, o
giz pelo pincel do motor e o dado na placa 1; a porta abre (o fim da demonstração com `?cap2=1` passa para a porta da s13). O erro da cruz MAIS:
a cópia pisca a cruz com o ponto do meio, o escuro repõe, o giz fica. A p25. `verify_colisao --sala 38` e `--sala 37`, também com `--resolvidas`:
zero buracos.

**Para os outros:**
- **[cenógrafo]** a arte inteira (hoje é o funcional legível, tema `umida`): a galeria (o parapeito de pedra tapa a grade de quem entra; a guarda de
  ferro da s12 mostraria de longe), a trave de ferro das cordas, a roda com o IGUAL no eixo, as correntes, o cesto e a alça, o GRANDE do centro (de
  pé na placa, ele tem de ler como "a pedra que já está no chão", e lá em cima, a 1 m, como "o centro vazio"), o quadro, o relevo de JULGAR, o giz no
  chão escuro (o risco quase não aparece nas capturas), o segredo da p25 (a casa manchada, o pedestal, o gancho; a ficha falava em grade no nicho:
  hoje é o nicho de laje de `makeGemNiche`).
- **[narrador]** o nome («A Lousa de Giz» / «The Chalk Slate» / «La Pizarra de Tiza», placeholder) e o subtítulo («Uma pedra já está no chão.» /
  «One stone is already down.» / «Una piedra ya está en el suelo.», placeholder); o título dos autos (JULGAR, a sugestão da ficha, em `autos.ts`;
  o mesmo do Tribunal); a legenda do erro é «A Casa não aceitou · O peso e o giz escreveram outra coisa.» (a da s5 dizia «O peso escreveu outra
  coisa.»); o relevo de JULGAR com o rótulo embaixo (`textos.md` §4 o punha na s18, que fica como reforço); a nota «PRONTA PARA LIGAR» da p25 no
  `textos.md` §1 pode virar «ligada».
- **[narrador] feito (30/11, `docs/cap2/textos.md` §3, «A Lousa de Giz»):** o nome fica («A Lousa de Giz» / «The Chalk Slate» / «La Pizarra de
  Tiza»); a legenda «Uma pedra já desceu.» / «One stone is already down.» / «Una piedra ya bajó.»; o título dos autos **MENOS** (não bate: a sala
  pede tirar um ponto; JULGAR já é do Tribunal e seria o terceiro JULGAR da sala); a legenda do erro e o rótulo do relevo ficam; a p25 confere
  (só o inglês: "gave me chalk") e está marcada como ligada; sem pensamento.

### 140.1 A Lousa de Giz: a arte (cenógrafo)

**A intenção.** A sala do **ditado a giz**: aqui se ditava um verbo à Casa. Quem ditava riscava as linhas numa lousa no chão, as pedras desciam nos
pontos, a Casa lia o desenho inteiro, e quem conferia olhava da galeria. O que pesa é claro (as pedras, as placas), o giz é o mais claro de todos, a
ardósia é escura e lisa, o resto é pedra no escuro. **Nada do puzzle mudou:** o bloco `SALA`, as nove placas, as cordas, as pedras, a roda, a
corrente, o cesto, o GRANDE, o quadro, o relevo, a leitura do giz (`gridFloor`, o retângulo de `readChalk`), a p25 e a porta ficaram onde estavam,
com as mesmas caixas; o que entrou de novo tem caixa própria.
- **A lousa do chão** (o pedido do giz): um plano de ardósia 4 mm acima do chão da grade, exatamente no retângulo em que a Casa lê o giz, vazado nas
  nove placas (a placa afundada fica rente ao chão e tem de se ver). Lajes de ardósia verde-azulada em fiadas de 60 cm e comprimentos soltos (nunca do
  tamanho de uma placa nem alinhadas com a grade), as lâminas ao comprido, a junta escura com um fio claro. **Não é superfície do giz:** o risco
  atravessa e cai no `gridFloor` de sempre (a leitura não mudou; `verify_c2_lousa_giz` e a solução no navegador conferem). Em volta, um **meio-fio**
  largo e baixo de pedra lavrada, por fora do retângulo: diz «aqui se escreve» e marca até onde a Casa lê; sem a borda escura e a laje clara das
  placas, não lê como placa. Com a ardósia, o risco de 4 cm, que no chão de pedra sumia entre as juntas e os grãos claros, salta do escuro de perto e
  a meia distância (PC e celular); a placa e a pedra claras também saltam dela, e de longe a grade se lê como um quadro escuro com nove casas. Depois
  de um primeiro tom (quase preto), a ardósia subiu um pouco: da galeria a grade era um buraco.
- **A galeria:** o parapeito de pedra virou a **guarda de ferro** da Lacuna (meio-fio baixo, montantes, balaústres a cada 32 cm, corrimão); a caixa do
  dado e o retângulo do jogador são os de antes. Da entrada, entre os balaústres, já se veem a lousa, as pedras penduradas, a roda e o cesto. Um
  **banco** de pedra de quem conferia, à direita da entrada (o segredo da p25 fica do outro lado). Embaixo da borda, quatro mísulas e duas **lesenas**.
- **O ferro:** cada trave das cordas virou uma **viga em I** (abas claras, alma escura) na mesma caixa, assentada em **mísulas** de pedra nas duas
  paredes; as duas vigas juntas da linha do cesto viraram uma **viga dupla** amarrada por chapas (é a que leva a roda). A roda desce da viga dupla
  por duas **chapas** de ferro com a sapata rebitada e o mancal no eixo (eram dois ferros finos sem caixa; as chapas têm caixa do dado, de 3,15 a
  4,2 m, em z ±0,26 do eixo). Conferido no navegador: os arremessos à pequena do cesto acertam e erram nos mesmos lugares com e sem a caixa das chapas
  (os de lado, na fileira do meio, já erravam: a roda e o centro estão no caminho, como o verificador diz).
- **O GRANDE do centro:** pousado, é a mesma pedra clara com o estribo das pedras caídas, dentro da placa afundada: lê como «a pedra que já está no
  chão». No ar, ele **balança** em volta do olhal (até ~2° enquanto a roda anda, e vai se acalmando até um resto quase parado; pousado, para): lê como
  pendurado, e embaixo dele a placa do centro aparece em cima, clara e vazia, igual às outras vazias. O balanço é de 1 cm, dentro da caixa dele.
- **A verga do capítulo:** quatro vigas de pedra lavrada atravessam o alto em mísulas, a 6,5 m (bem acima da trave das cordas, a 4,2, e da roda); a
  1ª corre na borda da galeria e a 2ª rachou e levou o estribo.
- **A luz:** uma tocha a mais, **embaixo da galeria** (entre as mísulas, longe da ardósia e de toda escrita): quem volta da lousa vê o caminho de volta,
  a vela de quem esperou e a água no pé da parede (era um muro preto). A luz fria de cima da lousa ficou um pouco mais forte (5 → 7; a ardósia
  devolve pouco). Fuligem velha em cima de todas as tochas.
- **O desgaste, com causa:** a água fica longe da lousa (a ardósia é mantida seca): a linha da umidade no pé das paredes, dois escorridos onde não há
  tocha perto, com o chão encharcado embaixo; no canto embaixo da galeria, o mais longe da lousa, a vela e a contagem de quem passou (`traces`);
  teias no alto dos cantos. A mancha de sombra grande que cobria a grade inteira saiu (a ardósia faz esse papel).
- **Decisão de detalhe (pela recomendação, regra do Pedro): o nicho da p25 fica o de laje** (`makeGemNiche`), não uma grade como dizia a ficha. A
  laje que desce é a cara do segredo em doze salas: uma grade nova ensinaria uma coisa nova sem motivo, e no capítulo do Peso uma grade lê como as
  grades G1 e G2 da s5, que são caminho e não segredo.

**Para os outros:**
- **[motor, proposta]** de longe (da galeria, a 15 m; do pé da escada, a 8 m) o risco de giz no chão ainda some em pontos soltos: 4,2 cm visto de
  raspão fica abaixo de um pixel do jogo, e os pontos que sobram caem num creme-amarelado na paleta. Não confunde (não é laranja nem pulsa como as
  brasas), mas um traço de chão um pouco mais largo (`Chalk`, `HALF` de 2,1 para ~3 cm só quando a normal é de chão) daria a linha inteira de mais
  longe, em todas as salas com giz no chão (a C8 também). Não mexi (é do motor e vale para o jogo todo).
- **[enigmista]** nada mudou na regra. O que pode interessar: o meio-fio da lousa marca na sala o retângulo exato de `readChalk`.

**Testes:** `tsc` (limpo no que é meu; ver o relatório), todos os `tools/verify_*.mjs` (OK, inclusive `verify_c2_lousa_giz` e `verify_i18n`),
`verify_colisao --sala 38` e `--resolvidas`. No navegador (servidor próprio, PC 1280 × 720 e celular deitado 844 × 390): a solução inteira com
arremessos de Fogo de verdade, o dado de Peso no cesto e recolhido, o giz pelo pincel do motor e o dado na placa 1 (a porta abre); o erro da cruz
MAIS; os arremessos à pequena do cesto de sete lugares, com e sem a caixa das chapas; e a pé (W) da entrada pela galeria, a escada, a frente da
lousa até a porta e o canto embaixo da galeria.

## 141. A sala 14 do capítulo 2: O Móbile, uma balança pendurada noutra, e COLOCAR (`?cap2=1`; enigmista)

**A sala** (`src/scene/rooms/c2movel.ts`; o motor novo `src/scene/pesoMovel.ts`; ficha s14 em `docs/cap2/puzzles.md`, 2ª rodada; nível 8;
`tools/verify_c2_movel.mjs`, reescrito: ele LÊ o bloco `SALA` da sala e usa o mesmo leitor de giz do jogo; a solução no `PUZZLES.md`, Sala 39).
A viga de cima pende do teto; na ponta da esquerda pende a viga de baixo (pratos P e Q), na da direita o prato R. Nivelado quando P = Q e
P + Q = R. As cordas de CIMA pendem de uma trave fixa (queimadas, a pedra cai dentro do prato); a de BAIXO do R pende do próprio prato (já pesa
nele; queimada, a pedra cai no chão); o funil com três pequenos lisos e a estela «COLOCAR ▢ PEQUENO CONFIRMADO» (o giz escreve o número, o Fogo
acende, caem N pequenos no R). Solução: queimar a de cima do Q e a de cima do R, DOIS, o dado no R (4 = 4; 2 + 2 + 2 + 2 = 8).

- **O motor `makeMovel`** (reutilizável): uma árvore de vigas e pratos (`{ prato }` ou `{ braco, thmax, desce, l, r }`), a regra das balanças do
  capítulo viga por viga (o mais pesado desce, IGUAL assenta no meio, travada pelos ferrolhos até o julgamento, MAIS e MENOS nos aventais, IGUAL na
  cartela de cada eixo); o que uma viga sente numa ponta é a soma de tudo o que pende dela. Os pratos pendem por quatro correntes; cada coisa pende
  da ponta da de cima (as posições se calculam da raiz para baixo). O dado de Peso pesa 2 parado num prato e anda com ele; `dieFrozen` no
  julgamento; a mira em qualquer lugar da bandeja leva o dado ao lugar dele, na frente (o soquete do prato, r 0,75). Serve à s15 a s18 se elas
  quiserem pendurar balanças.
- **A ficha corrigida (decisão de detalhe, pela recomendação):** a ficha tinha, no R, um GRANDE preso **e** um GRANDE pendurado embaixo, e a conta
  dela tratava o R como 2. Pendurado do prato, o de baixo pesa nele: com os dois, o R começa com 4 e a sala teria **4 respostas** (o verificador
  mostra). O R começa **vazio por dentro**: o que pesa nele é só a pedra de baixo (2). A solução, as iscas e os números do erro ficam os da ficha
  (192 tentativas, 47 erros acertam só a viga de baixo e 4 só a de cima). Ganhou-se uma armadilha nova e boa: quem esquece que a pedra de baixo
  pesa (ela não está DENTRO do prato) não acha resposta nenhuma (precisaria de COLOCAR 4) e volta a olhar.
- **Outras decisões de detalhe (pela recomendação, regra do Pedro):** (1) **cada vez que a frase acende, a Casa faz** (cumulativo: UM e depois UM
  dão dois); a frase acesa não reacende (é preciso mudar o giz, que a apaga); o que caiu fica até o escuro. (2) Um número que o funil não tem
  (QUATRO, CINCO): os pequenos estremecem e o giz sai; o que não é quantidade: o giz sai; TODOS vale o que resta (cheio, é TRÊS). (3) **O giz fica**
  depois do erro (é dele, como na s13); o escuro repõe as pedras, as cordas, o funil e a demonstração. (4) A pedra de baixo pende de um braço de
  ferro na **frente** do avental (embaixo do prato, o avental a escondia e o arremesso batia na bandeja: de 165 lugares na frente, 0 queimavam;
  agora 93%). (5) **A demonstração é acesa pelo jogador** (brasa no soquete, o convite ao Fogo), ao pé da escada, de frente para quem desce; ela é
  de graça: escrever outro número por cima do UM velho mostra outra quantidade. (6) A porta «IGUAL TODOS CONFIRMADO» acende sozinha quando as duas
  vigas assentam (não é exigida: o verificador mostra que «todos os pratos iguais» é uma leitura que falha, à vista).
- **Onde fica:** S[114] em `planta_cap2.py`, agora uma `Room` de verdade (`Room(114, 'S', 90, -31)`): o retângulo da planta aprovada, sem mudar
  (82–98 × -33–-15, 16 × 18 m), girada para o sul; entrada no norte e porta no sul, as duas em x 90. **O chão fica a -6, como a planta; a entrada,
  não:** o corredor 13→14 é plano e chega na altura da porta da s13 (-2), então a sala entra numa galeria a -2 e desce 4 m pela escada da parede
  da esquerda (22 degraus), como a s12 e a s13. O teto da planta subiu de -1 para +1,5. **O furo da face 4 em (84, -28)**, exato: no local da sala,
  (6, -3), à direita, logo depois da borda da galeria, a 6,9 m do puzzle mais perto (`narrowHole`). `--checar` limpo; o quadrado da face 4 conferido
  no jogo com `__mdd.skyHoles()`: (42,55; -137,95), (74,55; -137,95), (74,55; -105,95), (42,55; -105,95), lados de 32,000 m. As duas imagens da
  planta foram refeitas.
- **O motor:** nada mais. O Fogo queima a corda quando encosta nela ou na pedra e no ferro dela, a cada passo da física (`clampDie`); a mira trava
  na corda mirada; o escuro só com o jogador na sala (`ctx.here()`); depois do erro, o dado volta para a mão antes de pesar de novo.

**A prova** (`verify_c2_movel.mjs`, OK): uma resposta entre 192; cada ferramenta necessária; as iscas fecham (a corda do P, a de baixo do R, queimar
tudo, o dado no Q, TRÊS, esquecer a pedra de baixo, «todos os pratos iguais», o número como nome); todo erro faz pender uma viga, à vista. O giz:
DOIS, UM e TRÊS à mão em 99,6% a 100%, nunca como outra quantidade; dez palavras que não são quantidade, nunca. A geometria com o arremesso do
motor (a trava da mira, a ajuda de 0,5 e 0,75 m): as cordas queimam de 87% a 97% dos lugares na frente a até 3 m; a leitura do lugar de leitura
(do P à ponta da frase, 87°; no celular, um PEQUENO no prato mais longe tem 4 px e um GRANDE 8). **O custo:** ao acaso ~97 tentativas de ~26 s
(~42 min); quem usa o móbile como medidor sem contar, ~12 (~5 min); quem lê, 1. **A régua:** 8 (a ficha): a 1ª balança dentro de outra (somar o
que pende), o número antes da coisa, a pedra que pesa sem estar no prato, e a 1ª impressão (o dado no mais leve) erra; mais pesada que a s13.

**Conferida no jogo** (servidor próprio na 5391, desligado no fim; PC 1280 × 720 e celular deitado 844 × 390): da porta da s13 pelo corredor até a
galeria, a pé; a escada até o chão; a demonstração (o UM velho; depois DOIS por cima: caem dois); a solução inteira com arremessos de Fogo de
verdade, o giz pelo pincel do motor (`__mdd.stroke`) e o dado de Peso posicionado no R (a porta abre; o fim da demonstração com `?cap2=1` passa
para a porta da s14); os erros (o dado no Q; tudo queimado e TRÊS; QUATRO recusado). `verify_colisao --sala 39` e `--sala 38`, também com
`--resolvidas`: zero buracos.

**Para os outros:**
- **[cenógrafo]** a arte inteira (hoje é o funcional legível, tema `umida`): o móbile (as vigas, os estribos com as cartelas do IGUAL, os
  ferrolhos, as correntes dos pratos), a trave e os braços das cordas de cima (têm de ler como presos à trave, não ao móbile: é o que diz que a pedra
  ainda não pesa), o braço da pedra de baixo (tem de ler como preso ao prato: é o que diz que ela já pesa), o funil e a calha, a estela, a
  demonstração; a luz (o móbile e a pilha de pequenos no R ficam escuros; o lampião da estela é um ponto de luz provisório); da galeria, a guarda
  de ferro; o furo. A leitura de um ponto só (o lugar de leitura, 1,5; -5) mostra as três cargas, o funil e a frase em 87°: no celular é largo.
- **[narrador]** o nome («O Móbile» / «The Mobile» / «El Móvil», placeholder), o subtítulo («Tudo pende de um gancho só.», placeholder), o título dos
  autos (COLOCAR, a sugestão da ficha, em `autos.ts`), a frase da porta «IGUAL TODOS CONFIRMADO» (a proposta da ficha), a legenda do erro
  («A Casa não aceitou · O móbile pendeu.»). Sem pensamento. A pergunta q13 (PENA) vai no corredor depois da s14 (o coordenador liga).
  **Feito (narrador, 30/11; decisões de detalhe pela recomendação, em `docs/cap2/textos.md` §3):** o nome fica «O Móbile» / «The Mobile», e em
  espanhol «El Colgante» ("El Móvil" lê telefone); a legenda «Daqui de cima, parece brinquedo.»; o título dos autos **MAIS** (COLOCAR repetiria a
  estela; par com o MENOS da s13); o erro e a frase da porta ficam; a anotação dela em PENA («o que pesa?», item 14) entrou no caderno.

### 141.1 O Móbile: a arte, e o giz mais largo no chão (cenógrafo)

**A intenção.** A sala de **pesar o que pende**. O que ia ser pesado esperava atado na **trave** (do prédio, de pé no chão) e caía no prato quando a
corda era cortada; o funil dava os pequenos que a ordem da estela pedia; quem conferia olhava da galeria. Verga, não arco. O que pesa é claro, o
ferro é escuro, o resto é pedra no escuro. **Nada do puzzle mudou:** o bloco `SALA` (que o verificador lê), as vigas, os pratos, as pedras, as cordas
e as zonas de queima, a pedra de baixo, o funil (a caixa, os pequenos, a calha), a frase, a casa, o soquete, a demonstração, a porta e o furo da face
4 em (84, -28) ficaram onde estavam, com as mesmas caixas; o que entrou de novo tem caixa própria. Arremessos de Fogo de verdade nas quatro cordas
(12 lugares por corda, a até 3 m) dão **o mesmo resultado** antes e depois (comparado com o código de antes num servidor à parte): P 11/12, Q 12/12,
R de cima 9/12 (as três falhas atrás do funil, como no verificador), R de baixo 10/12 (as duas falhas a 3 m).
- **A trave é do prédio, não do móbile** (o pedido do enigmista): pilares de pedra lavrada que ficam no chão (plinto, fuste, cepo com a sapata de
  ferro), a viga em I das outras salas (abas claras, alma escura, rebites) e, em cada braço, uma **mísula de ferro** rebitada na alma, com a
  mão-francesa embaixo (atrás das correntes de trás do prato) e o olhal na ponta. A **corda de cima** sobe da pedra, dá um nó na ponta do braço,
  **corre por cima do braço até a viga**, dá voltas na aba de cima e o rabo pende na frente: está atada na trave. A corda inteira é do material da
  corda, então a mira clareia o caminho todo até o nó na viga, e o fogo a escurece inteira. De frente, o topo de cada corda cai na linha da viga em I
  que atravessa atrás dos três pratos; de lado e da galeria, o nó e as voltas na viga se veem.
- **O braço da pedra de baixo é peça do prato:** a braçadeira do mesmo ferro claro da borda abraça a borda da frente (por cima e na frente, com dois
  rebites), o braço tem a borda clara por cima como as vigas do móbile, uma alma embaixo o firma, e o olhal na ponta. Fica no vão entre MAIS e MENOS,
  acima das palavras do avental.
- **O funil:** uma **mesa** de pedra lavrada em cima do pedestal (o funil é mais largo que ele), com a mísula e o colar no pé; cantoneiras nas quinas e
  rebites na barra da frente; e, no lado da boca, a **comporta**: uma chapa pendurada numa dobradiça que **abre para cada pequeno que sai** e bate
  quando a Casa não tem tantos (o tremor de sempre). A mesma peça no funil da demonstração.
- **A estela vira monumento** (a da Lacuna): um pilarete em cada ponta, a cimalha em dois degraus e as duas argolas por onde foi içada; e o
  **lampião dela** num braço de ferro chumbado na capa, em cima da frase (a 1,75 m da frase, acima dela). Era um ponto de luz provisório; agora a luz
  tem causa. **A demonstração** é da mesma família: o 2º degrau da cimalha, o pé lavrado e o lampião no braço (1,6 m da frase): quem desce a escada
  vê, antes de tudo, uma ordem com a luz dela, e a reconhece depois na estela.
- **A luz do móbile e da pilha do R** (o pedido): uma viga de pedra nova a 2 m na frente do móbile (z -7,6) leva **dois lampiões**, um de cada lado
  (x -3,5 e 3,1), a chama a 4,2 m. As pedras, os pratos e a pilha do R ficam acesos de frente e as sombras caem para trás. **Decisão de detalhe (pela
  recomendação):** a chama fica acima da cartela de baixo (3,11 m) e **abaixo da de cima** (4,66 m), mas a 3,4 m dela e de lado; a 4,75 m, acima das
  duas, a luz chegava fraca demais aos pratos (testado). Os lampiões ficam fora das linhas de quem olha as cartelas da galeria e do lugar de leitura,
  e fora do alcance dos arremessos. A luz deles é o quente **pálido** da Lacuna, não o laranja das tochas (o marfim das frases continua marfim).
- **A tocha do fundo** saiu de x -3,6 para x -6,0: estava bem atrás do P, e de frente o clarão dela ficava atrás das cordas (o lugar mais claro do
  quadro era o fundo, não as pedras).
- **A arquitetura e o desgaste:** a verga (a viga dos lampiões e uma atrás, rachada, com o estribo); embaixo da galeria, quatro mísulas e duas
  lesenas; um banco de pedra na galeria, à direita da entrada; a linha da umidade no pé das paredes, um escorrido no canto de trás à direita com o
  chão encharcado; a vela e a contagem de quem passou na parede de trás, atrás da trave; fuligem velha em cima das tochas; os lampiões balançam dois
  dedos.
- **A leitura de um ponto só (87°):** a arte não resolve sem mexer no bloco `SALA`. No celular (844 × 390) os 87° cabem, mas a ponta direita da frase
  fica embaixo dos botões GIRAR e POSICIONAR. **Proposta ao enigmista:** aproximar a estela do móbile (x 5,4 → ~4,6) ou virá-la ~15° para o lugar de
  leitura; os dois são números do `SALA` que o verificador lê, então não mexi.

**O giz no chão (o motor, `chalk.ts`, a nota do §140.1):** o pontinho de giz no **chão** (normal para cima) tem meio lado de **3 cm** (era 2,1, e
continua 2,1 nas paredes e no teto). Só o desenho: a Casa lê o centro dos pontinhos, que não mudou. Conferido: todos os verificadores (inclusive
`verify_c2_lacuna`, `verify_c2_lousa_giz`, `verify_c2_constelacoes`, `verify_c2_movel` e `verify_lab`); no navegador, a mesma leitura antes e depois
(com o código de antes num servidor à parte) na s13 (o roteiro inteiro do enigmista: `1-4, 3-4, 4-5, 4-7`), na C8 (o mesmo risco, a mesma leitura) e
na s12 (giz na casa, que é parede: o código das paredes não mudou). De perto, o risco fica um pouco mais cheio; a 8 m, os pontos soltos viram
tracinhos mais ligados, mas **de raspão ainda se partem** (a 8 m, com o olho a 1,6 m, 6 cm de largura no chão viram ~1 cm na tela, abaixo de um
pixel). Para a linha inteira de longe, a saída seria no desenho e não no tamanho: um mínimo de 1 pixel de tela no vértice (proposta, não feita).

**Testes:** `tsc`, `npm run build`, todos os `tools/verify_*.mjs` (OK), `verify_colisao --sala 39` e `--resolvidas` (zero buracos; o olhal novo da
mísula ganhou caixa). No navegador (servidor próprio, PC 1280 × 720 e celular deitado 844 × 390): a solução inteira com arremessos de Fogo de
verdade, o giz pelo pincel do motor e o dado de Peso posicionado no R (a porta abre); a demonstração acesa; um passeio com W pela escada, pela
frente do móbile, por trás da estela e pela galeria.

## 142. A sala 15 do capítulo 2: A Balança que Fala, o cesto vazio, e a escada dos cestos (`?cap2=1`; enigmista)

> **06/12: o puzzle desta seção saiu do jogo.** A s15 foi refeita pela régua nova (as cordas cruzadas: §166). A sala, a planta, a borda, o Escrivão, o
> segredo da gema (§142.5) e a arte (§142.6) continuam; o puzzle (os quatro cestos, «ACENDER DOIS», a lisa, o cesto vazio) e a escada dos cestos ficam
> aqui como registro.

**O pedido do Pedro (30/11): o jogo não pode ficar repetitivo.** Um tipo de puzzle pode voltar, mas cada vez um pouco mais complexo; senão o jogador
aprende uma vez e faz todos. O capítulo 2 se apoia muito em balanças (s2, s7, s10, s12, s14), em cestos fechados (s15, s17, s18) e na grade 3×3 (s5,
C8, s13). Esta seção põe a s15 no jogo como um degrau de verdade acima da s14 e da s10, refaz a s17 e a s18 (de projeto) para que nenhuma se resolva
com o jeito da anterior, e confere as 18 salas. Solução da s15 no `PUZZLES.md`, Sala 40; a prova em `tools/verify_c2_cestos.mjs` (as três salas).

### 142.1 A s15: o que a ficha tinha, e por que mudou
A ficha (DOIS = 3; UM + TRÊS = DOIS; UM = QUATRO + 1; o CRIME 4) estava no nível da s14 ou abaixo: cada frase dava um peso quase direto, e o
verificador mostrou três furos. (1) **O cesto vazio não estava na conta.** O ferro do cesto não pesa no capítulo (o cesto da s3, o da s9, o aberto
do segredo desta sala); um cesto fechado pode estar vazio. Com o 0 na conta, a resposta deixava de ser a única possível (num dos pesos que
as frases aceitavam, UM e DOIS com o dado no CRIME também nivelavam). (2) **Pesar às cegas saía barato:** 3
julgamentos usando o lado que a balança pende. (3) **A lisa não fazia falta na prática:** quem lia só as outras e supunha cestos pequenos acertava na
1ª tentativa.

**A s15 agora** (os mesmos cestos, a mesma balança, a mesma resposta TRÊS e QUATRO com o dado na PENA; mudaram as frases e os pesos):
- no CRIME: «CRIME IGUAL TRÊS PEQUENO» (3); na moldura: «UM IGUAL QUATRO E PEQUENO», «DOIS E TRÊS IGUAL GRANDE» e, na lisa, «UM E TRÊS IGUAL DOIS»;
- dentro: UM 2, DOIS 2, **TRÊS vazio**, QUATRO 1.

**O que o jogador precisa entender de novo aqui** (nenhuma sala anterior pedia):
1. **Juntar duas frases para saber o que nenhuma diz sozinha.** Pela lisa, DOIS = UM + TRÊS; posta dentro de «DOIS E TRÊS IGUAL GRANDE», vira UM +
   dois TRÊS = GRANDE. Na s7 e na s10 as frases diziam o que estava aceso (uma de cada vez, contra a escolha); na s14 os pesos estavam à vista. Aqui o
   peso só existe na frase, e uma frase fala do peso de outra.
2. **Um cesto fechado pode estar vazio.** O UM tem pelo menos um pequeno (é o QUATRO e mais um); se o TRÊS tivesse qualquer coisa, o UM ficaria sem
   nada: o TRÊS está vazio. Quem acha que todo cesto tem alguma coisa dentro não acha peso nenhum que feche (contradição): é o sinal de que leu certo e
   pensou errado.
3. **A ignição que não pesa.** O QUATRO e o dado já pesam o CRIME (1 + 2 = 3). Mas a porta diz «ACENDER DOIS»: com uma corda só, a Casa não pesa e
   o soquete que falta pisca (sem punir). A 2ª corda tem de ser a de um cesto que não muda a conta: o vazio. É a mesma regra da porta da s7 (a porta
   conta), usada ao contrário.

**A prova** (`verify_c2_cestos`): uma resposta só entre 12, para todo peso de 0 a 9 compatível com as frases; os pesos ficam determinados; **cada
frase é necessária para ter certeza** (sem qualquer uma, nenhuma combinação nivela em todos os pesos que sobram: um critério mais forte que o da
ficha); as armadilhas (o número como peso, o número antes da coisa lido como nome, «todo cesto tem alguma coisa», a 2ª ignição em qualquer um) dão
outra coisa ou nada, e o erro mostra o lado. **O custo de não pensar:** ao acaso, ~6,5 tentativas de ~21 s; pesando às cegas com o MAIS/MENOS de cada
erro (o jogador que escolhe sempre a combinação mais provável, supondo cestos de 0 a 3, média de 200 jogos), ~5,6: o lado que a balança pende não
vira oráculo. Sem a lisa, quem pesa com as outras três precisa de ~3,6. Quem lê: 1. **Régua:** 8 (três camadas: a substituição, o vazio, a porta
que conta), no mesmo número da s14 e acima dela no que pede; a s14 era uma conta de pesos à vista.

### 142.2 A escada dos cestos (s15, s17, s18): uma ideia nova em cada, e o jeito da anterior não serve
A mesma máquina nas três (`pesoCestos.ts`, a regra no alto do `verify_c2_cestos`); o verificador confere, além de cada sala, **a escada**: o jeito
de resolver a sala anterior não resolve a seguinte.

| sala | a ideia nova | o que acrescenta à anterior | por que repetir a anterior não dá |
|---|---|---|---|
| **s15** A Balança que Fala (8) | o peso só se lê e se calcula juntando frases; o cesto vazio; a 2ª ignição que não pesa | (sobre a s14 e a s10) os pesos saem de igualdades entre cestos, não da vista nem de aceso/apagado | o jeito da s14 (contar o que se vê) não tem o que contar; o da s10 (testar cada frase contra a escolha) não acha pesos |
| **s17** O Ensaio (9) | **supor e conferir**: as frases de peso podem ser boatos, e a lei «UM BOATO IGUAL VERDADE» decide; **dois cestos vazios fazem dois boatos dizerem o mesmo** (como no Tribunal); o dado vai no **CRIME** | a s15 resolvia juntando frases até fechar; aqui as confirmadas sozinhas deixam várias contas, e cada boato é uma hipótese | só com as confirmadas (o jeito da s15): nenhuma resposta garantida. O hábito «um vazio e um que feche, o dado na PENA» não nivela com nenhum dos dois vazios: o par certo pesa MAIS que o crime |
| **s18** A Balança Grande (10) | **um cesto pende sobre o prato do CRIME**: o que cai lá conta contra; a resposta é uma **diferença** (um cesto em cada prato), não uma soma; o CRIME é liso | tudo da s17 (boatos, a lei, agora DOIS) com cinco cestos, mais o lado de cada um | contando tudo na PENA (o hábito da s17), nenhuma resposta garantida, e com os pesos certos a resposta não nivelaria; sem esfregar o CRIME, nenhuma |

**A s17 refeita** (projeto; a ficha nova em `docs/cap2/puzzles.md`): CRIME «DOIS GRANDE» (4); confirmadas «UM E DOIS IGUAL UM» (o DOIS está vazio,
dito com todas as letras: a s15 ensinou que pode) e «TRÊS E QUATRO IGUAL UM»; boatos «UM E TRÊS IGUAL TRÊS PEQUENO», «TRÊS IGUAL PEQUENO», «DOIS E
TRÊS IGUAL PEQUENO»; lei «UM BOATO IGUAL VERDADE». Com o DOIS vazio, os dois últimos boatos dizem o mesmo (o TRÊS pesa um pequeno): a lei derruba os
dois, o 1º é o verdadeiro (UM + TRÊS = 3), e só fecha com o TRÊS também vazio: UM 3, QUATRO 3. **Queimar UM e QUATRO e o dado no CRIME**: 6 = 4 +
2. A ficha antiga quebrava com o vazio (duas respostas) e quem lia só as confirmadas acertava na 1ª.

**A s18 refeita** (projeto): cinco cestos, **o CINCO pende sobre o CRIME**; CRIME liso «DOIS GRANDE» (4); confirmadas «DOIS IGUAL PEQUENO», «DOIS E
CINCO IGUAL TRÊS», «UM E CINCO IGUAL QUATRO»; boatos «DOIS IGUAL CINCO», «QUATRO IGUAL DOIS E GRANDE», «QUATRO IGUAL QUATRO PEQUENO» (o boato de que
o nome é o peso), «UM IGUAL TRÊS E PEQUENO»; lei «DOIS BOATO IGUAL VERDADE». Pesos UM 2, DOIS 1, TRÊS 2, QUATRO 3, CINCO 1. **Queimar QUATRO (cai na
PENA) e CINCO (cai no CRIME) e o dado na PENA**: 3 + 2 = 4 + 1. Pesando às cegas, ~9,2 julgamentos de 10,5 ao acaso. A ficha antiga era a s17 maior
(o mesmo raciocínio com mais frases). **[motor, para quando a s18 for feita]** `makeCestos` ganha o lado de cada cesto (`lado: 'crime'`: pende de
uma trave sobre o prato do CRIME e cai nele); **[cenógrafo]** o cesto do CRIME pendurado tem de se ler como «do lado do crime» de onde se lê. A linha
2 («PENA IGUAL CRIME BOATO») continua só no altar da s18; nenhuma das frases acima a antecipa.

### 142.3 As 18 salas do capítulo 2: o mecanismo, as ferramentas e a ideia nova de cada uma
| s | sala | o mecanismo | ferramentas | a ideia nova |
|---|---|---|---|---|
| 1 | A Placa | placa e grade com postigo; correntes cruzadas | Peso | o dado pesa; a placa certa é a do outro lado (a corrente cruza) |
| 2 | Os Quatro Pratos | balança travada | Peso | o dado pesa como um GRANDE; IGUAL volta ao meio; o dado soma com o que está no prato |
| 3 | O Contrapeso | corrente na roda | Peso | IGUAL fica onde está; a Casa não pesa gente e leva quem está em cima |
| 4 | A Casa das Máquinas | respiro; C7 | (Peso + Fogo, segredo) | a constelação cujo poste sobe pelo peso |
| 5 | A Lousa de Pedra | grade 3×3 de placas, cordas | Fogo + Peso | escrever com peso: o fogo põe pedras, o dado é o último ponto |
| 6 | As Gangorras | Fio de Fogo com calhas que viram | Fogo + Peso | o peso decide para onde o fogo corre |
| 7 | A Balança Acesa | balança com braseiros pendurados | Fogo + Peso | o que se acende cai e pesa; o peso faz duas frases dizerem o mesmo |
| 8 | As Pontes Levadiças | três pontes em contrapeso | Fogo + Peso | de que lado da conta se tira o peso; voltar |
| 9 | A Gaiola | elevador de contrapeso | Fogo + Peso (+ giz na cena) | tirar o peso certo (o PEQUENO) para o dado vencer; subir de dentro |
| 10 | O Arquivo Alto | a máquina da s7 | Fogo + Peso + giz | o giz LÊ; a porta não diz quantos; o dado no outro prato |
| 11 | O Mirante dos Pesos | respiro; C8 | (as três, segredo) | a constelação escondida: a lona que queima, a pista que só a frotagem mostra, a placa que trava (§156) |
| 12 | A Lacuna | balança e frase com casas | Fogo + Peso + giz | o giz ESCREVE um nome; a Casa faz o que a frase diz; o nome não é o peso |
| 13 | A Lousa de Giz | grade de placas e roda | Fogo + Peso + giz | o giz risca as linhas; TIRAR um ponto (o centro começa afundado) |
| 14 | O Móbile | balança pendurada noutra e funil | Fogo + Peso + giz | o número antes da coisa é quantidade; uma viga sente tudo o que pende dela |
| 15 | A Balança que Fala | cestos fechados | Fogo + Peso + giz | o peso só se lê e se calcula juntando frases; o cesto vazio; a ignição que não pesa |
| 16 | O Fio Pesado | Fio de Fogo, gangorras, braseiros de parede com canaletas longas | Fogo + Peso + giz | o tempo do fogo é ferramenta: o dado acende e, enquanto o fogo desce a parede, pesa na que pende; o peso fecha as saídas em vez de guiar o fogo (a linha é do giz, por cima do apagado); uma fonte fora da grade acende dois pontos (§143) |
| 17 | O Ensaio | cestos fechados com boatos | Fogo + Peso + giz | supor e conferir (a lei); o vazio faz dois boatos dizerem o mesmo; o dado no CRIME |
| 18 | A Balança Grande | cestos dos dois lados | Fogo + Peso + giz | o peso que cai no CRIME conta contra (uma diferença); o crime liso; o altar do Eco |

**Os pares que se repetem sem subir** (a conferência pedida):
- **s13 e a C8 (s11).** A C8 é a regra da s13 antiga (queimar duas barras, o dado embaixo da pedra que não é dele, o giz nas linhas), e a camada 2
  dela manda voltar **depois** da s13: o jogador chega lá sabendo mais do que ela pede. Como segredo (recompensa de notar, não de pensar) é
  aceitável, mas pela regra do Pedro é um passo para trás. **Proposta (para o Pedro decidir; muda um segredo pronto):** a C8 ganha a ideia da s13
  ao contrário (um ponto que a Casa já pôs e que o glifo da constelação não tem), ou passa a valer na 1ª passagem pelo Mirante (camada 1).
  **Resolvido de outro jeito (05/12, §156):** o Pedro pediu uma C8 com ideia própria e escolheu a opção A; a C8 nova não repete a grade da s13.
- **A gema `esc` (s15) e a s3.** O segredo é a lição da s3 (pisar na laje, o dado no cesto, subir) sem nada novo. É camada 2 de propósito (notar o
  cesto aberto e lembrar), e está à vista; fica como está. Se o Pedro quiser mais, a laje pode começar IGUAL (o cesto com um GRANDE e um PEQUENO) e
  pedir primeiro uma corda queimada, como a s9.
- **s7 e s10**, **s6 e s16**, **s5 e s13**: sobem (a torção da s10, o tempo da s16, as linhas e o ponto tirado da s13). **s2, s7, s10, s12, s14,
  s15**: cada balança pede uma coisa que a anterior não pedia (a tabela).
- **s16** (feita, §143): não virou «a s6 com mais calhas». Pede três coisas que a s6 não pedia, e o verificador prova que o jeito da s6 (montar
  antes e acender) não a resolve.

### 142.4 A s14: a estela fica onde está
O cenógrafo (§141.1) viu que, do lugar de leitura, a frase da estela cai embaixo dos botões no celular. A conta, agora no `verify_c2_movel`: no
celular deitado (844 × 390), olhando o meio do vão, o P começa a 137 px e a ponta da frase acaba a 707 px; os botões começam a 742. **O que tapa a
frase de perto é o dado da mão, não os botões.** E o que tem de ser visto junto é a conta (as três cargas e o funil, 61°), com folga; a frase se lê e
se escreve na própria estela, porque o giz pede 1,4 m. As duas mudanças propostas pioravam outra coisa: aproximar a estela (x 5,4 → 4,6) esbarra no
funil (as caixas se cruzam) e, recuada para não esbarrar, o soquete fica atrás do funil visto do lugar de leitura; girá-la 15° para o lugar de leitura
traz a ponta direita para a frente e **alarga** o vão. Nada mudou no `SALA` da s14.

### 142.5 A sala no jogo
- **A sala** (`rooms/c2cestos.ts`, a planta `planta_cap2.py`, a caixa de 16 × 12 m girada para o sul com a origem em (90, -8)): entra-se na galeria a
  -6 no mundo (o corredor plano da porta da s14) e desce-se 3 m pela escada da parede da esquerda; a porta, a -8, fica num patamar 1 m acima do chão,
  com degraus. A moldura na parede da esquerda, depois da escada; os rótulos CRIME e PENA em pedrinhas ao lado dos pratos; a tábua da porta com os
  dois soquetes. O fim da demonstração com `?cap2=1` passou para a porta desta sala.
- **O Escrivão** (`HISTORIA.md` E3, cap. 2, s15: «um salão de pesos, do alto; escreve um título a giz em cima de uma porta à frente e vai»; força 1,
  a prevista): na borda alta (4,4 m, nas paredes do fundo e da direita), de costas, escrevendo ESCREVER a giz em cima da porta (o título da s16)
  enquanto o jogador está na sala; depois vira e sai pelo arco da direita, que dá para o salão de pesos. Sem fala. O pó do giz continua caindo.
- **O segredo** (a gema `esc`, a 6ª do jogo, `gems.ts`): a laje em contrapeso no canto da direita (pesoRoda.ts, a regra da s3) sobe 4,25 m com quem
  está nela quando o dado vai no cesto aberto do poço; da borda, o nicho ao lado do título. A mira do cesto vai até a alça (de cima da laje, por cima
  do meio-fio do poço, o que se vê do cesto é a borda e a alça). Nada dela junto do Escrivão: força 0 (a gema não é dela).
- **O motor:** `pesoCestos.ts` (`makeCestos`: a balança do móbile com uma viga só, os cestos nas cordas, o Fogo pelo toque a cada passo da física,
  «ACENDER n» com os soquetes que piscam, o julgamento pelo dado, o erro que pende e então o escuro com `ctx.here()`, o dado de volta à mão antes de
  julgar de novo; `makeLisa`, a tábua lisa); `pesoMovel.ts` ganhou `alto` (o dado em cima de um cesto caído ainda pesa no prato).
- **Colisão:** a capa do meio-fio do poço, os trilhos e as braçadeiras acima dele, a capa da galeria e o lado dos degraus baixos ganharam caixa;
  `verify_colisao --sala 40` e `--resolvidas`: zero buracos (a s14 também).
- **Testes:** `tsc`, `npm run build`, todos os `tools/verify_*.mjs`, `verify_i18n`. No navegador (servidor próprio, PC 1280 × 720 e celular deitado
  844 × 390): a solução com arremessos de Fogo de verdade, o giz pelo pincel do motor na lisa e o dado posicionado na PENA (a porta abre, a saída
  fecha a demonstração); os erros (DOIS e TRÊS com o dado no CRIME: a PENA sobe; QUATRO e UM com o dado na PENA: desce; uma corda só: o soquete
  pisca; a 3ª corda não pega); o segredo inteiro (a laje sobe, a borda, o nicho, a gema).

**Para os outros:**
- **[narrador]** o nome («A Balança que Fala», placeholder), o subtítulo («Os cestos estão fechados.», placeholder), o título dos autos (DIZER, a
  sugestão da ficha, em `autos.ts`); a legenda do erro é a de sempre («A Casa não aceitou · A balança pendeu.»). As frases novas da s15 estão acima;
  as da s17 e da s18, na ficha. Uma frase de pensamento para quem fica preso na contradição do vazio seria bem-vinda, mas não é necessária (o soquete
  que pisca já pede a 2ª ignição).
- **[cenógrafo]** a arte da sala (o que está aqui é o funcional legível); em especial: os quatro cestos idênticos e o nome bem legível na plaqueta; o
  cesto aberto do segredo, que é o único que mostra o que tem dentro (ele ensina que o ferro não pesa: ler bem o GRANDE dentro dele, de onde se
  passa); a borda alta e o arco do Escrivão; no celular, o dado da mão tapa a parte de baixo dos cestos vistos do lugar de leitura (o jogador anda,
  mas vale olhar). **Feito: §142.6.**
- **[narrador], feito (30/11, `docs/cap2/textos.md` §3; no jogo em 05/12):** o nome fica (en «The Scale that Speaks», `roomnames.ts`), a legenda é
  «Iguais por fora.» / «Alike on the outside.» / «Iguales por fuera.» (força 1, tabela E3 da `HISTORIA.md`), o título dos autos fica DIZER.

### 142.6 A Balança que Fala: a arte (cenógrafo; feita em 30/11, pausada no §144, trazida de volta em 05/12)
**A intenção.** A sala onde a Casa pesava o que não se via: as cargas FECHADAS desciam da trave para o prato da PENA, o CRIME já estava no outro, e
quem pesava não abria nada: lia as frases e fazia a conta. Por isso é uma sala de LER: um lampião em cima de cada coisa escrita (a moldura, a tábua da
porta, os dois pratos) e o resto, pedra no escuro. Da borda alta, quem escrevia os títulos passava para o salão de pesos. **Nada do puzzle mudou:** o
bloco `SALA` inteiro, os cestos (tamanho, lugar, as caixas), a trave e as cordas, a balança, a moldura e a lisa, a porta e os soquetes, a laje, o cesto
aberto (as caixas do dado são as chapas de antes), o poço, a roda, a borda, o nicho e o Escrivão. O que entrou de novo tem caixa própria (§124).
- **As plaquetas dos cestos** (`pesoCestos.ts`, vale para a s17 e a s18): pedra escura, lisa e **sem junta** (numa peça de 25 cm a junta da cantaria
  cruzava a plaqueta e lia como um traço do glifo), um pouco mais larga, num **aro de ferro com um rebite em cada canto** (uma malha por cesto). O nome é
  o mesmo glifo, no mesmo tamanho. A laje da frase do CRIME é da mesma pedra, presa ao cesto por duas talas de ferro; os pilares da trave ganharam o cepo.
- **A luz dos pratos:** uma viga de pedra nova a 1,8 m na frente da balança (a verga da viga da balança, com mísulas) leva **dois lampiões** em
  correntes compridas, um em cima de cada rótulo, **por fora da balança** (CRIME em x -2,8, PENA em x 4,0), a chama a 3,7 m. O da PENA fica à direita da
  trave, não na frente dos cestos: de nenhum lugar ele está entre a mão e uma corda (e fica bem acima do arco do Fogo). Os lampiões balançam dois dedos.
- **A luz das frases ganhou causa:** os dois pontos de luz sem fonte (a moldura e a tábua da porta) viraram **lampiões em braços de ferro** chumbados
  na parede, em cima de cada uma (a chama a 1,75 m ou mais da escrita, acima dela). **Ajuste de 05/12:** a luz deles ficou mais pálida (0xffe2c4) e a
  da moldura mais fraca (14 → 9): com a força de antes, de perto, o marfim das confirmadas puxava para o dourado, que no jogo é a escrita ACESA pela
  Casa, e a frase da porta é acendível (apagada, tem de ler marfim). A tábua da porta ganhou **capa e peitoril** (antes lia como um pedaço da parede).
- **O cesto aberto do segredo** é de **grade** (os aros, os cantos e quatro barras por lado, a 12 cm; uma malha por material): o GRANDE se vê por cima
  e por entre as barras, com a sapata de ferro dos GRANDES da laje. A tocha do canto saiu da parede da frente (atrás do cesto, em contraluz) para a da
  direita (x 8, z -0,7). **Ressalva:** no poço escuro, o GRANDE lê como um bloco claro dentro da grade, não como um cubo nítido.
- **A borda e o arco:** batentes de pedra lavrada dos dois lados do vão; no chão da borda, embaixo do título, o **pó do giz** que caiu (força 0: é do
  título, não do manto) e a pedra gasta do caminho até o arco (só se vê de cima, no segredo).
- **Desgaste e quem passou:** a linha da umidade no pé da galeria e da parede do fundo, um escorrido embaixo da borda do fundo com o chão encharcado e
  a gota (`ambience.drips`); a vela e a contagem de alguém embaixo da galeria, à esquerda, longe do puzzle; fuligem velha em cima das tochas; o caminho
  gasto vai até a frente da PENA (onde se carregava o prato).
- **O dado da mão no celular (o pedido do enigmista):** do lugar de leitura, as plaquetas ficam logo acima do dado da mão e se leem; o pé dos cestos e o
  prato, não. Não pus marca no chão para um lugar de leitura melhor: no capítulo do Peso, uma laje diferente no chão lê como placa de pressão.
  **Proposta (motor, não arte):** com o jogador parado e a mira num alvo, o dado da mão desce um pouco no celular.
- **Trazida de volta (05/12):** do patch de `docs/pausado/` vieram só as partes da s15 (`c2cestos.ts`, `pesoCestos.ts`; aplicaram limpo, os dois
  arquivos não tinham mudado desde a pausa); nada da s16 nem da C8. Refeito em cima do código de hoje: a gaiola e o vidro dos quatro lampiões dividem
  dois materiais (antes, dois por lampião), a luz das frases (acima) e o `noHud` dos testes tira também o giz da mão (`frame.ts`, só para capturas).
- **Desempenho** (`verify_desempenho --salas 39-40 --query '&cap2=1'`, Pixel 7 emulado, CPU 4×, SwiftShader; a s14 na mesma passada serve de régua,
  porque o código dela não mudou): trabalho do quadro p50 46,3 → 51,6 ms, p95 76,6 → 81,2, pior 370 → 187; chamadas 334 → 336; triângulos 67 mil;
  luzes 16, sombra 1; placa 48 + 7 MB, iguais. A s14 foi de 51,2 para 56,6 ms de p50 entre as duas passadas sem mudar nada: a diferença é ruído da
  máquina (a razão s15/s14 ficou 0,90 → 0,91). Emissores: 12 (eram 10; o motor só empresta luz de verdade aos mais fortes perto).
- **Testes (05/12):** `tsc`, `verify_c2_cestos` (sem mudança), `verify_colisao --sala 40 --resolvidas` (zero buracos), `npm run verificar -- --tudo`.
  No navegador, PC 1280 × 720 e celular 844 × 390 com toque, sem erro de página: a solução com arremessos de Fogo de verdade (TRÊS e QUATRO, o dado de
  Peso na PENA: `solved`, a porta abre) de dois lugares no PC e de um no celular. Capturas: `docs/videos/c2s15_entrada.png`, `c2s15_balanca.png`,
  `c2s15_plaquetas.png`, `c2s15_cesto_aberto.png`; o passeio: `docs/videos/c2s15.mp4`.

## 143. A sala 16 do capítulo 2: O Fio Pesado, o tempo do fogo como ferramenta (`?cap2=1`; enigmista)

**A sala** (`src/scene/rooms/c2fiopesado.ts`; as calhas são as da s6, `pesoGangorra.ts`; a ficha s16, 2ª rodada, em `docs/cap2/puzzles.md`; nível 9;
`tools/verify_c2_fio_pesado.mjs`; a solução no `PUZZLES.md`, Sala 41). Escrever **ESCREVER** (os pontos 2, 3 e 6 e uma linha só, 2-6, por cima do
braseiro do meio, que fica apagado) no chão do Fio de Fogo, com as gangorras da s6 e dois **braseiros de parede** fora da grade. A rede e a
geometria ficam no bloco `const SALA = {...}; // fim da SALA`, que o verificador lê do arquivo.

### 143.1 O que o jogador precisa entender de novo (o pedido do Pedro: nada se repete sem subir)
A s16 volta ao chão de três salas (o Fio de Fogo e O Fogo que Corre, do cap. 1; As Gangorras, s6). O que ela pede que nenhuma delas pedia:
1. **O tempo do fogo é uma ferramenta.** O fogo de um braseiro de parede leva 6,5 s descendo a parede em zigue-zague, aceso o tempo todo, e o
   relógio só anda com o dado de volta à mão. Nesse tempo, **o mesmo dado que acendeu faz um segundo trabalho**: pesa na ponta de uma calha que
   pende, antes de o fogo chegar. Na s6, segurar a que pende depois de acender perdia por 0,9 s (o verificador de lá prova), e a resposta usava
   o sentido dela; no Fogo que Corre o tempo era contra o jogador (a chama morria). Aqui é a janela, e o relógio é o próprio fogo.
2. **O peso fecha, não guia.** Na s6 as calhas levavam o fogo para riscar as linhas de FAZER. Aqui a única linha passa por cima de um braseiro que
   não é ponto: fogo nenhum a risca (o fogo que corre acende a ponta), ela é do giz (a regra da s13). Então **nenhuma** canaleta da grade pode
   queimar, e cada calha encostada num ponto tem de descer PARA ele. A que já está certa (a 2-5) é a isca do «virar tudo».
3. **Uma fonte fora da grade, que a Casa não lê**, acende dois pontos sem linha entre eles: três pontos com duas ignições. F dá o 3 e o 6; G, o 2 e
   o 5 (o 5 sobra: «os dois braseiros de parede», a simetria, é a isca).

**Por que o jeito da s6 falha:** a s6 se resolvia montando as calhas antes e dando uma ignição na ponta da que pende, para que ela levasse o fogo no
sentido dela. Aqui o 3 tem de acender e o 4 não, e a 3-4 pende para o 4: no sentido dela o 3 vaza, e nenhuma ignição a usa a favor. O verificador
prova que «montar tudo antes e acender» não escreve ESCREVER com nenhum par de ignições, nenhuma montagem e nenhuma hora da 2ª ignição.

### 143.2 O que mudou da ficha (2ª rodada)
- **A bica do F saiu.** A ficha mandava o óleo de F para o 0 ou para o 6 por uma bica IGUAL; era mais uma calha de guiar o fogo (a ideia da s6), sem
  nada novo. F tem agora duas canaletas fixas, ao 3 e ao 6.
- **A que pende passou da 6-7 para a 3-4 (a pedra no 4).** O relógio tem de estar na tela de quem segura: mirando a ponta da calha, o fogo
  descendo a parede precisa aparecer. Com a 6-7, a canaleta de F corria às costas de quem mirava (até 105° do meio da mira). Com a 3-4, quem segura
  de dentro da grade (entre o 3, o 4, o 6 e o 7) vê a canaleta F→3 inteira enquanto mira; de lá F está a ~4,6 m, ao alcance do arremesso.
- **G dá o 2 e o 5** (a ficha: o 5 e o 8). O 2 é um ponto do glifo: a isca da simetria fica forte (quem pensa «um braseiro de parede de cada lado»
  acende 2, 3, 5 e 6).
- **A canaleta fixa 4→6 saiu**: estava no vão 4-6, que é o chão do giz (o risco não se lê em cima de um sulco). O verificador confere que os vãos
  2-4 e 4-6 ficam livres, com os pontos de leitura do giz a 0,28 m ou mais de qualquer canaleta, calha ou braseiro.

### 143.3 A prova (`verify_c2_fio_pesado.mjs`, OK)
- **Uma resposta só** entre 632 610 casos: os 55 pares de braseiros (os nove, F e G), as duas ordens, 71 horas da 2ª ignição (de logo depois a
  14 s) e os 81 estados das quatro calhas na hora em que o fogo chega a elas (baixa de um lado, do outro, ou virando). A prova é FOLGADA: deixa o
  jogador mudar qualquer calha depois de acender, todas ao mesmo tempo, se o fogo chega a ela 0,3 s depois da 1ª ignição. Mesmo assim: o 2 e F, e
  as quatro calhas fechando.
- O motor do verificador é a `FireGrid` com o `onLit` das gangorras, por eventos e com o tempo de cada canaleta.
- **As armadilhas:** o jeito da s6; «virar tudo»; F e G; fogo no centro; dois dos três pontos direto; não segurar (ou chegar tarde): o fogo
  escorre do 3 para o 4, à vista.
- **Cada pista necessária:** sem a pedra, a 3-4 se viraria antes; com as canaletas de parede curtas (0,8 s), ninguém chega (a janela contada da
  última ignição, a mão a ~2,3 s); sem o giz, os pontos 2, 3 e 6 não são palavra.
- **O tempo:** 6,5 s até o 3, com o dado na mão; quem está no lugar leva ~2,3 s, o lento ~3,6 s: 2,9 s de folga. A chama da parede anda 1,4 m/s
  (as da grade, 3,5 m/s): lê-se como o relógio. Do melhor lugar de segurar, 100% da canaleta F→3 na tela mirando a ponta do 3.
- **O espaço:** nada se cruza no chão; as canaletas de parede saem da prateleira, só descem, não se cruzam; as pontas de toda calha se posicionam do
  chão livre; o Fogo alcança F (525 lugares de 20 cm de onde também se segura a 3-4), G e o 2, com o arremesso do motor (a mão 0,6 m à frente do
  olho, 0,3 à direita, 0,26 abaixo).
- **O custo de não pensar:** ao acaso, 880 combinações, ~441 tentativas de ~24 s (~3 h); quem entendeu F e o 2 e testa as calhas, ~8,5 (~4 min);
  quem traz o jeito da s6, nenhuma serve. Quem lê: 1.
- **Régua:** 9, acima da s15 (8): quatro camadas (a linha do giz por cima do apagado, a fonte de fora, fechar em vez de guiar, e o tempo), e a do
  tempo pede planejar a ordem e o lugar antes de agir.

### 143.4 A sala no jogo
- **A planta** (`planta_cap2.py`): a caixa da estimativa, 20 × 11 m (58–78 × 2,5–13,5 no plano), girada para o OESTE com a origem em (76, 8); entra-se
  pela parede leste (o corredor plano da porta da s15, a -8), sai-se pela oeste para a s17; chão a -8, teto a -3,5. Sem furo (a face 4 não passa
  aqui). `--checar` sem problemas.
- **A porta que o Mirante vê sem título** (o salão de pesos, `c2mirante.ts`, plano (66, -2) a -8): é a da s16 do lado do salão. A parede direita
  da sala é a do norte, a 4,5 m do salão, e o ponto da porta do salão cai no prolongamento dela, no meio da grade (local z -10). A sala não tem
  abertura para o salão (como a s12 a s14; a s15 tem o arco escuro da borda). O título é o que o Escrivão escreve na s15: **ESCREVER**, que vira o
  título dos autos desta sala (`autos.ts`), a giz em cima da entrada, por dentro. É também o glifo que a sala pede: o que ele escreveu na entrada é o
  que o jogador escreve dentro. Força 1, a prevista para a cena da s15; a sala não acrescenta nada a ela.
- **O fim da demonstração** com `?cap2=1` passou para a porta desta sala (é a última da lista; `exitReached` com a porta aberta).
- **A sala:** o mirante da s6 na frente da grade; nove braseiros em grade (passo 2,8 m); as canaletas fixas; quatro calhas; as prateleiras de F e G
  (1 m de altura) nas paredes dos lados, com as canaletas de parede (o sulco com chevrons na parede e no chão, a queima correndo com a frente de
  fogo e a luz); na parede da porta, ESCREVER sobre o arco, a cópia ao vivo (pontos acesos da grade, linhas de fogo e de giz) e «ACENDER DOIS» com
  dois soquetes.
- **O motor:** `GridEdge.time` em `firegrid.ts` (cada canaleta pode ter o seu tempo; sem ele, o `runTime` da grade, como antes). O fogo da sala
  para durante a cena do dado queimando e em qualquer cena ou conversa (`ctx.paused()`: a janela é justa), e só anda com o dado de volta à mão.
  Os erros escurecem só com o jogador na sala (`ctx.here()`).
- **Testes:** no navegador (servidor próprio, PC 1280 × 720 e celular deitado 844 × 390): a solução com o giz pelo pincel do motor, as viradas
  posicionando o dado, as ignições com arremesso de verdade (o 2 e F, de dentro da grade) e o dado posto na ponta do 3 enquanto o fogo desce; os
  erros (chegar tarde, F e G, virar tudo). `tsc`, `npm run build`, todos os verificadores, `verify_i18n`, `verify_colisao` nesta sala e na s15.

### 143.5 Para os outros
- **[narrador]** (feito em 05/12, §143.8) o nome («O Fio Pesado», placeholder: «The Heavy Thread», «El Hilo Pesado»), o subtítulo («O fogo da parede não tem pressa.»,
  placeholder), a legenda do erro («A Casa não aceitou · O fogo e o giz escreveram outra coisa.»). O título dos autos é ESCREVER (o da cena da s15),
  não uma escolha livre. A pergunta q14 (ESPERAR) no corredor depois daqui fica com quem liga as perguntas (`textos.md` §6).
- **[cenógrafo]** a arte inteira (hoje é o funcional legível sobre o desenho da s6). Em especial: as prateleiras de F e G como coisa da casa do óleo
  (o braseiro de parede é diferente dos nove do chão); as canaletas de parede com relevo de verdade (hoje são sulcos chapados na pedra) e a chama
  que desce legível de dentro da grade e do mirante (é o relógio); a pedra da 3-4 bem clara, junto do braseiro do meio; no celular, conferir que
  de dentro da grade a canaleta F→3 e a ponta do 3 ficam fora do dado da mão. A porta do salão no Mirante: hoje sem título sempre; depois da s15,
  ela poderia mostrar o ESCREVER (pede um marco da cena da s15; não mexi). Se um dia ela virar abertura de verdade, cai na parede de G e das
  canaletas dele.

### 143.6 A volta ao jogo (05/12; enigmista): o que mudou ao trazer a sala do patch
Feita em 30/11 e guardada em `docs/pausado/` antes do commit (§144); trazida à mão sobre o motor dividido (§145–146): o construtor entrou em
`engine/constants.ts` (o último da lista com `?cap2=1`, então o fim da demonstração é a porta desta sala), o nome em `roomnames.ts`, os autos
(ESCREVER) em `autos.ts`, a planta (`planta_cap2.py` e o `planta_cap2.json` gerado, idêntico ao do patch; `--checar` sem problema), o tempo por
canaleta (`GridEdge.time`) em `firegrid.ts`. O puzzle é o mesmo da 2ª rodada (a solução, a rede e os tempos não mudaram). Três coisas novas:
- **O verificador lê o motor de hoje.** `verify_c2_fio_pesado.mjs` procurava as constantes do dado (o posicionar, o repouso, o alcance, o olho, o
  Fogo) no `scene.ts`; elas moram agora em `engine/` (`die.ts`, `frame.ts`). Ele passou a ler `scene.ts` e `engine/*.ts`, como o da s6. Sem isso
  a prova de unicidade não rodava (nenhuma das constantes era achada).
- **A mira de Fogo nas cestas de parede (achado no navegador).** As cestas de F e G ficam a 2,15 m, acima do olho. Mirado nelas, o arremesso reto
  batia no ferro da cesta ou na prateleira e voltava: no navegador, de 4,6 m, só entrava lançado a ~30° para cima, e um quique na prateleira de F
  chegou a cair no braseiro 6, gastando uma ignição (o erro de mão parecia de ideia: §4 da régua do enigmista). Agora a sala tem `fireAim` e
  `fireNear` só para F e G (a regra das cordas da s14 e do elevador): com a mira sobre a cesta, a mira vira o ícone de acender e o motor calcula o
  arco até ela. Ela só liga **quando o arco do motor alcança** (o `arcTo` não usa o impulso para cima do arremesso; a velocidade e a gravidade do
  Fogo estão no bloco SALA, `arco`, e o verificador confere que são as do motor): de longe, nada acende na mira, e quem quer chega perto ou lança
  alto, como no capítulo 1. O verificador conta: 219 lugares de onde a mira alcança F e o posicionar alcança a ponta do 3 sem andar; em 17 deles,
  mirando a ponta, o relógio fica na tela (dentro da grade, x -1,6 a -1,2); dos outros, um passo para a direita (com 2,9 s de folga). Os nove
  braseiros do chão ficam sem ajuda (estão na altura de sempre).
- **Nada mais mudou na lógica.** Os textos continuam os placeholders marcados (o nome, o subtítulo, a legenda do erro; §143.5).

**Testes (05/12):** `tsc`, `verify_c2_fio_pesado` (OK), `verify_c2_vocabulario`, `verify_vocabulario`, `verify_i18n`, `npm run verificar -- --tudo`
(com a colisão desta sala). No navegador (o servidor de desenvolvimento, PC 1280 × 720 e celular deitado 844 × 390 com toque), sem erro de página:
a solução com o giz pelo pincel do motor (os vãos 2-4 e 4-6 lidos), as viradas posicionando o dado de Peso (2-1 e 6-7, recolhendo), os arremessos de
Fogo de verdade (o 2, e F de (-2,6; -8,6) com a mira nova), o dado posto na ponta do 3 enquanto o fogo desce (no relógio do jogo, 1,3 s depois de o
dado voltar à mão; o fogo chega ao 3 6,5 s depois), a porta abre, anda-se com W pela porta e vem o fim da demonstração. No celular, a troca de face
pelo botão GIRAR, o arremesso pelo botão e o posicionar pelo botão POSICIONAR. Os erros no PC: não segurar a 3-4 (o fogo escorre do 3 para o 4, o 7 e
o 8; a cópia pisca; o escuro repõe as calhas e apaga tudo; o giz fica) e F com G (acende a grade quase inteira).

### 143.7 O Fio Pesado: a arte (cenógrafo, 05/12)
**A intenção.** A casa do óleo: a sala onde a Casa escrevia com fogo no chão do Fio, e o óleo dos dois braseiros de parede descia por canaletas
talhadas na parede. O fogo correu ali muitas vezes: em cima das canaletas e das cestas a pedra está preta de fuligem e SECA (a água do capítulo
some onde o fogo passa). O ponto focal continua o da s6 (a grade e o ESCREVER sobre o arco); o que a arte acrescenta é que **o relógio se lê**: o
fogo que desce a parede é a coisa mais viva da sala. **Nada do puzzle mudou:** o bloco `SALA` inteiro (a grade, as calhas, os caminhos e os tempos
das canaletas de parede, as prateleiras e a altura delas, o mirante, a parede da porta, o giz, o arco), os nove braseiros e as cestas de F e G, a
mira de Fogo, as calhas (`pesoGangorra.ts`, que é da s6 também), a laje do giz e os tempos. `verify_c2_fio_pesado` passa igual.
- **As canaletas de parede com relevo:** antes o sulco boiava 8 cm na frente da parede; agora corre num **cordão de pedra lavrada** que sai da
  parede, com uma capa em cima do primeiro trecho e um peitoril embaixo do último (só nesses dois lados: no «<» os dois trechos de cada canaleta
  correm juntos por ~1,5 m, e uma borda no meio taparia o fogo do outro trecho). No pé da parede, a bica de pedra onde o sulco desce ao chão (5 cm,
  fora da colisão). Em cima de cada trecho, a **fuligem em faixa** (textura própria que repete a cada 1,6 m: nada esticado). Os chevrons são os de
  sempre (o mesmo desenho, a cada 32 cm, no sentido do óleo); os doze sulcos viraram **uma malha** (eram doze materiais).
- **O relógio:** a frente de fogo da parede ganhou um **brilho no ar** (o `flameGlow` das tochas, somado, sem gravar profundidade), que anda com
  ela; de dentro da grade, a 5 m, a chama pequena do sulco era um ponto. A luz que anda com a frente é a de antes.
- **As prateleiras de F e G (a casa do óleo, o braseiro de parede não é um dos nove):** plinto de pedra lavrada, uma **cinta de ferro** com rebites
  onde a pedra rachou com o calor (a rachadura desce dela), o **óleo que transbordou** da cesta e escorreu pela frente (preto-castanho, brilho frio,
  nada de laranja), **dois sulcos curtos na capa** com chevrons, da cesta aos dois cantos de trás, onde as canaletas começam (o óleo de F e de G se
  divide ali, à vista: é a verdade da rede, não uma pista nova), e a **fuligem grossa** que sobe da cesta até o teto, com a mancha no teto. Tudo
  dentro da caixa e do retângulo de sempre (§124).
- **O contrapeso da porta (a máquina do Peso à vista):** à direita do arco, a 2,6 m do ESCREVER (longe da cópia, da frase e dos soquetes, que ficam
  à esquerda), um contrapeso de pedra entre dois trilhos de ferro, preso a uma corrente que entra na viga por um aro de ferro. Quando a porta sobe,
  ele **desce** até o batente de pedra no chão: o «certo» da sala com um corpo. Grande, sem número nem marca (não é peso de puzzle). A corrente acima
  da viga não se desenha (`setDrawRange`, sem atravessar o teto da planta); a caixa do dado acompanha o bloco e a corrente; o retângulo cobre
  batente, trilhos e vão (ninguém passa por baixo). O monólito leva um tom mais claro que o do kit (contra a parede escura, o escuro lia como buraco).
  Ressalva: numa foto parada, de longe, ele ainda é discreto; ele lê pelo movimento, quando a porta abre.
- **Desgaste com causa:** a fuligem velha no teto em cima dos nove (a da s6); a linha da umidade cortada onde o fogo passa (as paredes das canaletas
  e das prateleiras ficam secas), em quatro trechos com um material só; o caminho gasto da entrada à escada do mirante e da borda da grade à porta
  (a laje do giz fica limpa). Perto da entrada não pus nada no chão: é lá que fica o segredo da p26 (a placa que a cal contorna no escuro).
- **As calhas** ficaram como estão: o desenho delas (pedra escura de borda clara, chevrons, óleo na ponta baixa, a pedra clara da que pende) é o da
  s6, onde o jogador aprendeu a lê-las, e o arquivo é o mesmo nas duas salas; trocar por ferro ou bronze mudaria a cara de uma peça de puzzle já
  ensinada. Nas capturas, os chevrons e a pedra da 3-4 leem de dentro da grade.
- **Colisão (§124):** os cordões ganharam retângulo (o jogador fica a 0,3 m) e caixa do dado ao longo dos trechos de parede (o dado nem chega: a
  parede o segura a 22 cm); o contrapeso como acima. `verify_colisao --sala 41 --resolvidas`: zero buracos (um miúdo, à parte).
- **Desempenho** (`verify_desempenho --salas 40-41 --query '&cap2=1'`, Pixel 7 emulado, CPU 4×; a máquina oscila muito entre passadas, a s15 serve
  de régua): antes (com as mudanças guardadas, na mesma sessão) p50 49,8 ms, p95 158,7, chamadas 429, triângulos 142 mil; depois, três passadas:
  p50 55,0 / 54,3 / 57,2, p95 137,9 / 116,4 / 149,5, chamadas 502 / 490 / 444, triângulos 164 / 156 / 154 mil. Luzes 16, sombra 1, placa 72 → 73 MB,
  nenhum material montado jogando (uma passada acusou 2; repetida com o registro dos programas, nenhum novo). Como o número de chamadas da varredura
  oscila, contei em seis lugares fixos da sala, antes e depois: **as mesmas chamadas** (215 × 222 na entrada, 480 × 485 de frente para a porta;
  ±8) e 0,7 a 1,6 mil triângulos a mais (a corrente e os cordões). O que entrou foi pago juntando: os doze sulcos numa malha, as fuligens de todas as
  chamas numa, os quatro trechos da umidade num material, o desgaste, as rachaduras, o óleo e as bicas no `kit.bake`. Nenhuma luz nova (o brilho da
  frente é um sprite, só aceso com o fogo correndo).
- **Testes (05/12):** `tsc`, `verify_c2_fio_pesado` (igual), `verify_colisao` nesta sala, `npm run verificar -- --tudo`. No navegador, PC 1280 × 720 e
  celular 844 × 390 com toque, sem erro de página: a solução inteira com arremessos de Fogo de verdade (o 2 e F com a mira nova; o dado de Peso na
  ponta do 3 enquanto o fogo desce; no celular pelos botões GIRAR, ARREMESSAR e POSICIONAR), a porta abre e anda-se por ela até o fim da
  demonstração; e de novo na gravação do vídeo, no relógio virtual. Capturas: `docs/videos/c2s16_entrada.png`, `c2s16_mirante.png`,
  `c2s16_fogo_na_parede.png`, `c2s16_calha.png`; o passeio (15 s: a entrada, F aceso, o fogo descendo a parede, o dado segurando a 3-4, o 3 acende, a
  porta abre e o contrapeso desce): `docs/videos/c2s16.mp4`.
- Duas exportações sem mudança de comportamento: `ceilSoot` (a fuligem do teto da s6, `c2gangorras.ts`) e `crackTexture` (`peso.ts`).

### 143.8 O Fio Pesado: os textos e a folha p26 (narrador, 05/12)
**Os textos** (os placeholders do §143.5 decididos; `docs/cap2/textos.md`, «O Fio Pesado»):
| o quê | pt | en | es |
|---|---|---|---|
| nome (o apelido dela; fica) | O Fio Pesado | The Heavy Thread | El Hilo Pesado |
| legenda (nova) | Fuligem até o teto. | Soot up to the ceiling. | Hollín hasta el techo. |
| erro (fica) | A Casa não aceitou · O fogo e o giz escreveram outra coisa. | The House did not accept it · The fire and the chalk wrote something else. | La Casa no lo aceptó · El fuego y la tiza escribieron otra cosa. |
| título dos autos | ESCREVER (`escrever`; o da cena da s15, não muda) | | |
- **A legenda.** «O fogo da parede não tem pressa.» entregava o relógio, a camada mais funda do puzzle (o enigmista apontou). A nova constata o que
  se vê de quem entra, a fuligem da arte (§143.7) em cima das canaletas, das prateleiras e dos nove: o fogo já correu muito ali. As prateleiras de F
  e G estão à vista de qualquer jeito; a legenda não diz que o fogo desce, nem devagar, nem que dá tempo. Força 0.
- **O nome fica:** ela nomeia pela novidade (o Fio de Fogo com o peso das gangorras), como nas três lousas; "Thread" e "Hilo" como no Fio de Fogo,
  para o par ler no mapa. ESCREVER não bate: ela viu o fio com peso; os autos, o que se faz nele.
- **O erro fica:** a família da s6 e da s13; diz só que o desenho não é o do modelo (a cópia que pisca mostra o quê).
- **Sem pensamento e sem fala do dado.** Nada aqui é momento crítico da história; o fogo que desce a parede é a coisa mais viva da sala e se mostra
  sozinho. Nem ao achar a p26 (o pensamento de toda folha achada já basta).

**A folha p26** (texto aprovado em 30/11, `textos.md` §1 e §7 item 12; força 1, agora na tabela E3 da `HISTORIA.md`), em `herpages.ts` depois da p25:
«Digo o meu nome em voz alta quando acordo, para não perder. / Sei que começava com» · «I say my name out loud when I wake, so I won't lose it. /
I know it started with» · «Digo mi nombre en voz alta al despertar, para no perderlo. / Sé que empezaba con». 7 / 7 / 7 linhas; para no meio,
como o relato. É o 3º fio do nome do capítulo (p22, p25, p26). Sem erro plantado.

**O segredo (o da ficha 3.5 do enigmista, como projetado; `c2fiopesado.ts`, bloco `P26`, fora do bloco `SALA`):** perto da entrada, no canto da
vela dela e dos riscos de contagem na parede esquerda (o chão que o cenógrafo deixou livre, §143.7).
- **À vista o tempo todo:** um nicho de pedra lavrada **fechado** na parede esquerda (z −0,3, peitoril a 1,05 m), ao lado dos riscos dela, o mesmo
  desenho do nicho da p21.
- **A laje que parece chão** (0,84 m, no meio em (−4,3; −0,3)): o mesmo piso, com o desenho do chão continuando (o chão ganhou um vão: quatro pedaços
  numa malha só, UV do mundo, sem emenda), uma junta de 1,5 cm, a saia escura e a cova embaixo. É superfície: o fantasma do posicionar pousa nela.
- **No escuro de um erro** (o da sala, 2,5 s), a **cal** contorna a laje: um traço de mão falhado e torto, a cor e a conta da cal escrita
  (`cal.ts`: só abaixo de um quarto da luz). Lê-se do mirante e de perto da entrada; de dentro da grade fica às costas (camada 2: errar de
  propósito e olhar em volta, a lição d'O Escuro e do MENOS do Fogo que Corre).
- **O dado de Peso parado nela:** ela afunda 6 cm com o dado junto (`dieFloor` e a posição do dado em repouso, como as placas), e 0,5 s depois o
  nicho abre (a laje da boca entra no peitoril); «Pegar a folha». Gente não afunda; o dado de Fogo não pesa (sem o aviso «Leve demais», que
  denunciaria a placa escondida). Aberto, fica aberto (`bonus`); com a folha no caderno, começa aberto. O de Peso fica nela (`holdsDie`).
- **Fora do puzzle:** a 4 m da grade, sem frase, sem fogo; a Casa não a lê; o bloco `SALA` não mudou e o `verify_c2_fio_pesado` passa igual.
  Longe da borda do Escrivão (s15).
- **[enigmista]** o segredo segue a ficha 3.5 dele, sem mudança de regra; falta só a conferência dele (CLAUDE.md: todo puzzle passa por ele).

**Testes (05/12):** `tsc`, `verify_i18n`, `verify_c2_fio_pesado`, `verify_c2_vocabulario`, `npm run verificar -- --tudo`. No navegador (servidor de
desenvolvimento, `?cap2=1`; PC 1280 × 720 em pt e es, celular deitado 844 × 390 em en), sem erro de página: a cal 0 com luz e 1 no escuro, 0 de novo
quando a luz volta; o dado de Peso posto na laje pelo posicionar do motor (ela afunda, o dado desce para 0,16, o nicho abre); «Pegar a folha» /
«Take the page» / «Tomar la hoja»; a p26 entra no caderno (página 30, a folha nova) e cabe nos três idiomas.

## 144. O congelamento da gema (bug do Pedro, 30/11)
No celular (Android, o app instalado), ao pegar a 1ª gema, a da Cisterna, o jogo travou e foi preciso fechar e abrir de novo. Medido no navegador
com um Pixel 7 emulado (deitado, com toque) e a CPU 4 vezes mais lenta (`tools/verify_gema.mjs`; o Chromium daqui desenha na CPU, então os
milissegundos são piores que num celular, mas as contagens e os tempos de relógio valem):
- **A cena andava no tempo do QUADRO, cortado em 50 ms.** A 2 ou 3 quadros por segundo, a cena da gema (~6 s) passava de 30 s com o jogador
  travado (busy, mira escondida), e a rede de segurança (20 s de CENA) só soltava depois de ~3 min: para quem joga, o jogo congelou. Agora a
  cena da gema e o caderno andam no RELÓGIO (até 1/4 s por quadro), e há um limite de relógio: 14 s na 1ª gema, 9 s nas outras. Antes: não
  terminou em 32,5 s. Depois: 5,7 s, e o jogador volta a mexer.
- **O GUARDA das cenas** (`guardScenes` no laço, fora do quadro: vale mesmo se o quadro quebrar antes de chegar na cena): a gema, o dado
  queimando (8 s) e o giro de câmera (8 s) têm tempo máximo de relógio; passou, a cena acaba e o jogador volta. Em desenvolvimento, um quadro
  de mais de 200 ms (ou 250 ms entre quadros) numa cena avisa no console; `__mdd.cineStats()` guarda o pior quadro e o pior intervalo.
- **Os dois contextos gráficos a toda velocidade.** A cena da gema era a única exceção do §117: o mundo e o caderno desenhavam juntos em todo
  quadro. Agora o caderno aberto vale também para ela (o mundo a cada 4 quadros) e, enquanto a gema voa, no celular o mundo é redesenhado em
  quadros alternados (na 1ª gema: o mundo 20 vezes, o caderno 53).
- **O caderno montava tudo na primeira vez que aparecia**, e numa partida continuada essa primeira vez era a gema: 9 materiais e 8 texturas no
  meio da cena. Agora o contexto do caderno (o livro, as folhas que viram, a placa do fundo, a gema, o halo e o pó) é montado no carregamento,
  junto do jogo. Antes: 9 montagens na gema. Depois: 0, na gema, ao abrir o caderno e na folha nova.
- **A memória da placa no celular.** A fila do §104 punha na placa as texturas de TODAS as salas (~1700 texturas, ~140 MB no capítulo 1, ~225 MB
  com o capítulo 2), para sempre, e o caderno entra por cima. No celular (toque), só sobem as das salas PERTO (a caixa da sala a menos de 15 m
  da atual, ou a anterior e a seguinte na lista) e as das salas LONGE (mais de 35 m, fora da vizinhança) saem da placa quando o jogador muda de
  sala; uma textura de corredor, do HUD ou de qualquer sala perto fica. Na Cisterna: 677 texturas na placa em vez de 1700. Nada sobe para a
  placa no meio da gema ou com o caderno na mão. `?vram=tudo` volta ao de antes.
- **O caderno no celular** desenha com no máximo 1,5 pixel por pixel e, agora, no máximo ~0,9 milhão de pixels (um tablet deitado passava de 2).
- A foto da miniatura não é tirada no meio da gema nem com o caderno na mão; o salvamento já esperava o fim da cena.
- **Se a placa cair mesmo assim:** o jogo grava em `mdd-erro` o que estava acontecendo (qual contexto, a gema em cena ou não, o caderno, a sala)
  antes de recarregar; e se, ao abrir, o navegador não deixar criar o desenho 3D (no celular, depois de uma queda, ele às vezes bloqueia o 3D
  da página até ser fechado), a tela diz para fechar o jogo e abrir de novo, em vez de ficar parada.
Testado: `tsc`, `npm run build`, todos os `tools/verify_*.mjs` (colisão sem buraco), `verify_i18n`, e `tools/verify_gema.mjs` (Pixel 7, CPU 4x):
1ª gema em 5,7 s, 2ª em 3,0 s, caderno abre em 1,2 s e guarda em 1,1 s, a folha nova em 1,3 s, nenhum material montado no caderno, e, com o
tempo do jogo parado à força, a cena encerrada pelo relógio em 9,4 s com a gema guardada e o jogador solto.

### 144.1 A tela de carregamento paga as "primeiras vezes", o caderno com o mundo parado e o perfil do celular (pedido do Pedro)
- **Os materiais que se montavam no meio do jogo.** O three só monta o que está VISÍVEL, e o corte das salas vizinhas (§106) escondia a sala
  inteira (`visible = false`) e, com ela, as luzes de verdade dela (a lua do Vestíbulo, a chama do nicho da Lousa, a lua da Galeria): o número de
  luzes mudava e o three remontava TODOS os materiais na hora. Agora a sala cortada só manda as malhas para uma camada que a câmera não vê (2);
  as luzes ficam, e a conta das luzes não muda mais. E, no carregamento, o mundo inteiro é montado com tudo visível (o que nasce escondido
  também) e desenhado UMA vez (todas as salas, sem cortar o que está fora da câmera, com os mapas de sombra de todas as luzes, mais o dado e o
  giz do HUD), o que sobe as malhas e monta os materiais das sombras. Medido nas salas 1, 2, 3, 4, 5, 7, 11, 14, 21 e 24 (Pixel 7, uma volta
  olhando em volta): **antes, 38 materiais montados no meio do jogo; depois, 2.**
- **O caderno** (o contexto, as folhas, a placa do fundo, a gema, o pó) é montado e desenhado uma vez, escondido, no carregamento.
- **Com o caderno aberto, o mundo NÃO é desenhado** (antes, a cada 4 quadros): o canvas do jogo fica com o último quadro, escurecido e um pouco
  borrado (um filtro da página, de graça), e volta ao normal quando o caderno fecha. No celular: com o caderno aberto, 0 desenhos do mundo em 2 s.
- **O perfil do celular** (`config.ts`): no celular (toque), qualidade "média" (10 luzes de verdade em vez de 12), sombras "baixas" (uma chama com
  sombra, sem a sombra da luz principal) e sem oclusão de ambiente (no celular ela só fica na qualidade alta). Aplicado uma vez por aparelho
  (`imageAuto`): quem estava com o que o jogo escolhia antes passa para o perfil; quem tinha mudado fica com a sua escolha. O PC continua alto.
- **A resolução dinâmica** (só no celular): abaixo de ~25 quadros por segundo por 3 s, o pixel do jogo fica um ponto de tela maior (no Pixel 7
  deitado, de 206 para 137 linhas: o mesmo pixel art, mais graúdo); acima de ~48 por um tempo, volta; se pesar de novo logo, espera o dobro.
- **A memória da placa no celular:** o quadro de tudo sobe as texturas de todas as salas no carregamento; no 1º quadro de jogo as das salas longe
  saem (na Cisterna, ~35 MB de texturas na placa em vez de ~140).
- Ficou para depois: o lixo de memória por quadro vem quase todo das chamadas de desenho do próprio navegador (as nossas funções somam menos de
  10%); o trabalho por quadro no celular ainda passa de 25 ms em p95 nas salas grandes (`tools/verify_desempenho.mjs` mede sala por sala e serve
  de guarda daqui em diante).

## 145. A divisão do scene.ts (arrumação do código, sem mudar nada no jogo)
O `src/scene/scene.ts` tinha ~7 mil linhas, quase tudo dentro de um `createScene` só. Os subsistemas grandes saíram para `src/scene/engine/`,
sem mudar comportamento, visual nem ajuste nenhum (mesma ordem de montagem, mesmos números). O `createScene` continua dono do estado e do laço:
cada módulo é uma **fábrica** (`createX(cx)`) que recebe `cx`, um objeto único montado no começo do `createScene` com getters (e setters, para
o que o módulo muda) das variáveis dele; o valor é lido na hora do uso, então a ordem de montagem é a mesma de antes. O que a fábrica devolve
volta a ser constante do `createScene` no mesmo lugar onde o trecho estava. A API pública (`createScene`, `SceneApi`, `SceneOptions`, `Tool`,
`ChalkMode`, `StickState`) é reexportada pelo `scene.ts`; as salas não mudaram.

O que mora onde (`src/scene/engine/`):
- `api.ts`: os tipos públicos (opções do React e o que o `createScene` devolve). `constants.ts`: as chaves da URL (`?lab`, `?vitrine`, `?bench`,
  `?quarto`), a lista das salas em ordem (`BUILDERS`) e as faces do dado. `kinds.ts`: tipos internos compartilhados (luz, caixa, fases).
- `post.ts`: o pós-processo (paleta por capítulo em tabela 3D, contorno, pontilhado, o shader que junta sala, HUD e transições).
- `opening.ts`: a abertura (o dado caído que acorda, a queda do Escrivão pelo poço, as câmeras de cena).
- `roomctx.ts`: o `Ctx` que cada sala recebe (`makeCtx`) e o RESOLVIDO (§79).
- `world.ts`: montar o mundo pela planta (salas, corredores, as gotas que se veem), o mapa do caderno (`realWorld`), `roomAt` e as salas ativas,
  desenhadas ou escondidas (`applyActive`, `setCulled`).
- `lights.ts`: o motor de luz (§64), as sombras e o som do fogo. `reading.ts`: olhar inscrições e as anotações junto dos símbolos (§101).
- `passage.ts`: a passagem entre capítulos (§122). `quiz.ts`: as perguntas do dado (§42).
- `input.ts`: teclado, toque, mouse e a captura do mouse. `movement.ts`: a colisão e o andar do jogador (rampas, degraus, gravidade).
- `title.ts`: a tela inicial (§3.1 da INTERFACE). `boot.ts`: `begin`, as telas de carregamento, o aquecimento da placa e a VRAM do celular.
- `debug.ts`: o `window.__mdd` dos verificadores (só em desenvolvimento; o `scene.ts` só o chama com `import.meta.env.DEV`, fora do build).

Ficou no `scene.ts` (~3.270 linhas): o renderizador e as cenas, o dado (HUD, rosto, física, arremesso), o giz, o caderno, o altar, a queima, a
cena de acordar, tamanho e qualidade (resolução dinâmica), o salvamento, a interação, a fala do dado, o som do lugar, o laço (`frame`) e a API.
Para tirar mais um trecho: o mesmo molde (fábrica + `cx`); o `tsc` acusa o que faltar no contexto.

## 146. A divisão do scene.ts, segunda parte (arrumação do código, sem mudar nada no jogo)
Continuação do §145, no mesmo molde (fábrica `createX(cx)`, chamada no ponto do `createScene` onde o trecho estava; o estado que mais de um
módulo lê ou muda continua sendo variável do `createScene` e chega pelo `cx`, com getter e setter). O `scene.ts` caiu de ~3.270 para ~1.510
linhas. O que saiu (`src/scene/engine/`):
- `frame.ts`: o laço inteiro: o quadro (`frame`), o `loop` que o chama, o guarda das cenas (§144), o erro guardado (`mdd-erro`) e a sala vizinha
  só quando se vê (§106). Ficam no `createScene` o `raf`, o relógio (`last`, `t`), o balanço dos passos e o que a API mexe (`benchCam`, `cullOn`).
- `ambience.ts`: o que o quadro chama do lugar: o som do lugar (§60), a cor do capítulo (LUT e grau), os pontos quentes, o pó do teto e o sino
  do resolvido.
- `diehud.ts`: o dado como malha e HUD: o dado da mão e o do mundo, a sombra, o corpo invisível do jogador, o fantasma do posicionar, o giro,
  o dado vivo (olhar, falas, desenho do glifo), as faces e o rosto de cada número. A face, o giro e as falas (`face`, `spin`, `talkUntil`...)
  continuam no `createScene`.
- `die.ts`: duas fábricas: `createDie` (a física do dado arremessado, a mão no mundo, o recolher, o olhar dirigido) e `createDieThrow`
  (arremessar, a mira e o posicionar, a ação, escolher a face), cada uma no lugar dela na montagem.
- `quality.ts`: o tamanho da imagem (`resize`), as configurações (`applyConfig`) e a resolução dinâmica do celular (`dynTick`, §144).
- `save.ts`: o resumo do salvo, quando salvar e a foto da miniatura no momento parado (§104).

Ficou no `scene.ts`: o contexto `cx`, o renderizador e as cenas, a luz da sala e o escuro, o estado do dado e do jogador, o giz e a
pedra-sabão, o caderno, o altar, a queima, a cena de acordar e o pular, a interação e a mira de Fogo, a fala do dado e a API.

Riscos e cuidados (conferidos): (1) as variáveis `let` que o resto do motor também usa ficaram no `createScene`, declaradas logo antes da
chamada da fábrica (antes ficavam no meio do trecho; os valores iniciais são constantes, então a ordem não muda nada); (2) nenhuma função era
`function` içada: todas eram `const`, e nada as chama antes da fábrica rodar (o `tsc` acusaria); (3) caminho quente: cada fábrica nova lê UMA vez, ao ser montada, as
constantes do `createScene` declaradas antes dela (`const { camera, rooms, pos, ... } = cx`: objetos e funções que nunca trocam de valor);
pelo getter do `cx` só passa o estado que muda (`let`: `t`, `mode`, `dieState`...). Sem objeto nem função nova por quadro. Medido contra o
commit anterior (trabalho do quadro sem o desenho e o teste de desempenho), a diferença ficou dentro do ruído da medição. Os verificadores que leem o texto do motor (`verify_c2_gangorras`, `verify_c2_placa`) leem
`scene.ts` e `engine/` e tiram o `cx.` antes de procurar.

## 147. A troca de face sem número nem nome: o glifo do próprio dado acende (pedido do Pedro, 01/12)
**Decisão (Pedro, 01/12):** as faces do dado **não mostram mais número nem nome na tela**. Trocar de face não abre mais a legenda
`3 · Fogo / Queima.` (nem `n · ? / Selada.`): no lugar dela, um efeito curto que sai do próprio dado, na língua do jogo. Os números continuam
só por dentro (código, teclas 1 a 6) e nos **pontinhos pintados no dado 3D** (os puzzles e os furos de luz do mapa dependem deles).
- **O glifo que já está pintado no dado acende** (Pedro, 01/12, depois de ver o 1º vídeo: nada de glifo solto subindo por cima do dado). O
  glifo de cada face (`story/faceglyph.ts`; 3 = ACENDER, 2 = IGUAL, 1 = DE NOVO (decidido pelo Pedro em 02/12; antes era ECO); 4 a 6 ainda sem palavra) mora na face de CIMA do dado da mão,
  a escolhida. Na troca o dado já tomba para trazer a face nova para cima; junto, **o giro vai para o quarto de volta em que a face de cima
  fica de pé para quem olha** (giro 0, o mesmo do desenho do dado, §26) e fica ali um tempo, e durante o efeito o dado **se inclina um pouco
  para a frente** (até 0,5 rad, e volta), para essa face ficar de frente. Os pontinhos, o rosto e os puzzles não mudam.
- **A base (toda face):** o dado brilha rápido na cor da face, só com as luzes que o dado da mão já tem (a de baixo puxa para a cor dela e a
  de trás, a da tela inicial, apagada no jogo, acende um contorno; tudo volta ao normal no fim), e o glifo da face de cima brilha mais forte.
- **Fogo:** o fogo **corre pelo sulco do glifo, traço por traço, na ordem da escrita** (as cores da luz dos glifos da parede, §56), com a parte
  ainda apagada em brasa escura, a frente do fogo mais clara e duas ou três fagulhas atrás dela.
- **Peso:** o glifo pisca em **ouro pesado e fosco com um baque** (a intensidade sobe devagar e estoura no baque, ~0,12 s), e o **dado afunda um
  pouco na mão** logo depois e volta devagar.
- **Eco** (face 1, selada por enquanto, mas pronta): o glifo **brilha duas vezes, a segunda mais fraca**, como um eco.
- **As outras / palavra ainda não vista:** só um brilho curto da marca apagada (o losango), seguindo a regra do §27. **Face selada:** nada acende,
  só o som de selada. **Dado fora da mão:** só o som.
- **Regras:** 0,9 s; não segura a entrada (uma troca nova recomeça do zero, devolvendo antes o brilho da face anterior); "Reduzir o movimento"
  tira o afundar e diminui a inclinação; "Reduzir tremores e clarões" deixa os brilhos mais fracos. Desempenho: nenhuma luz nova e nenhum
  desenho no quadro. As variantes do brilho da face (os 12 quadros do fogo correndo e o ouro fosco do Peso, 64 × 64) são feitas uma vez por
  glifo (`textures.ts`, `dieFlashTextures`) e só se troca o `emissiveMap` da face (o mesmo programa de desenho); o resto é a
  `emissiveIntensity`. Código: `src/scene/engine/faceflash.ts` (o relógio e as curvas), `diehud.ts` (`flashFace`, a troca do brilho no fim
  do `updateRostos`, as luzes), `die.ts` (`selectFace`), `frame.ts` (o afundar e a inclinação). `__mdd.faceFx(t)` congela o efeito no instante
  t (`null` solta), para testes e gravações.
- *(Histórico: a 1ª versão, mostrada ao Pedro no mesmo dia, punha um glifo 2D por cima do dado, nascendo do topo com raios de pixel e subindo;
  ele preferiu que acendesse o glifo do próprio dado.)*
- **O caderno, página das faces** (`book/pages.ts`): as seis faces começam numa **interrogação** (sem pontinhos nem nome). Quando a face ganha
  glifo (a mesma regra), a interrogação vira o **glifo a tinta**, num cartãozinho colado como os do dicionário, e ao lado vai **o que o jogador
  anotou para essa palavra no dicionário** (a última linha da anotação: as respostas às perguntas do dado entram embaixo; até duas linhas); sem
  anotação, uma linha pontilhada a lápis esperando. Tocar numa face com glifo abre a palavra no dicionário, no lugar de anotar.
- **O pensamento do passeio do caderno na página das faces** (narrador, 02/12; `book/book3d.ts`): era «As faces do dado. Só uma tem nome, por
  enquanto.», do tempo em que a página mostrava nomes. Agora: «As faces do dado. Só uma tem símbolo, por enquanto. Ao lado, o que eu acho que é.» /
  «The die's faces. Only one has a symbol, for now. Beside it, what I think it is.» / «Las caras del dado. Solo una tiene símbolo, por ahora. Al
  lado, lo que creo que es.» Constata o que a página mostra (uma face com glifo, as outras na interrogação) e diz, na voz dele, o que vai ao lado
  (a anotação dele, a mesma pergunta «o que eu acho» do dicionário), sem nomear face nem efeito. Na mesma passada, o nome e a descrição guardados
  da face 1 em `src/faces.ts` (escondidos na tela desde este §) deixaram de ser «Ricochete / Quica nas paredes...» e passaram a «Eco · Repete.» /
  «Echo · Repeats.» / «Eco · Repite.», no estilo de «Queima.» e «Pesa.».
- Quando o jogador ganha o Peso (Tribunal), o dado conversa e pede para abrir o caderno na página das faces, onde a interrogação vira o IGUAL:
  **§149** (textos do narrador, feito em 03/12).
- **Som (sonoplasta, 01/12):** cada face ganhou a sua assinatura curta, por cima do toque de sempre do dado girando na mão (§86, `put2` e
  `bounce1`, que continuam), toda de gravação real e sincronizada com o brilho: **Fogo** (`face_fire.mp3`, 0,73 s) é o sopro da chama pegando
  (bastão de fogo, LEGIT Audio) com três estalos de lareira (AntumDeluge) em 0,10, 0,22 e 0,34 s, os instantes do fogo correndo pelo sulco;
  **Peso** (`face_weight.mp3`, 0,55 s) é o baque surdo do pedregulho caindo (só o grave) com o corpo fosco de um metal grave batido
  (rubberduck), tocado 0,10 s depois da troca para cair no baque do brilho (0,12 s) e no afundar do dado; **Eco** (`face_echo.mp3`, 0,34 s) é um
  toque seco e macio (rubberduck) que se repete 0,40 s depois, a 40% da força, abafado (1,5 kHz) e com mais sala, junto do 2º brilho. As outras
  faces e a palavra ainda não vista: só o dado girando; a selada continua com o som de selada. Volumes baixos (0,36 / 0,42 / 0,30 e 0,12, no
  canal dos efeitos), com ±5% de altura e até −15% de força sorteados a cada troca para não soar mecânico; **uma troca nova corta em 40 ms o que
  a anterior ainda tocava** (inclusive o eco que ainda não começou), para trocas rápidas não empilharem. Código: `audio.ts` (`faceMark`,
  `faceCut`), chamado por `diehud.ts` (`flashFace`) só quando o efeito acende de fato; arquivos feitos por `tools/build_audio.py` (16 KB
  os três). Demonstração: `docs/videos/troca_de_face_som.mp3` e `.mp4`.

## 148. Os relatórios de erro automáticos (pedido do Pedro, 02/12)
**Decisão (Pedro):** quando o jogo publicado dá problema na mão de alguém, um relatório pequeno chega sozinho ao Supabase dele, para ele ver
na tela de administrador e colar na conversa com o Claude. Segue o molde dos jogadores (§108): a chave pública só deixa chamar uma função; ler
e apagar, só o login do Pedro.
- **O que é detectado** (`src/story/relatorios.ts`):
  - **erro:** `window` `error` e `unhandledrejection`, e os erros que o próprio jogo já pegava: o erro do laço (`loopError` em `engine/frame.ts`,
    o mesmo que grava `mdd-erro`, §144);
  - **congelou:** um quadro (o intervalo entre dois `requestAnimationFrame`) de mais de 1 s com a página à vista; e a cena presa que o guarda
    das cenas encerrou (gema, dado queimando, giro de câmera; §144). Não conta: a aba escondida, a página congelada pelo navegador, a janela
    sem foco, o aparelho que dormiu (mais de 1 min), a tela inicial e o carregamento; depois de voltar (`visibilitychange`, `pageshow`,
    `resume`, `focus`) os 5 primeiros quadros, e depois de começar a jogar os 60 primeiros, ficam de fora;
  - **lento:** a mediana dos quadros de 10 s acima de 50 ms (no mínimo 20 quadros), uma vez por sala por abertura do jogo;
  - **contexto:** a placa de vídeo derrubou o contexto do jogo ou do caderno (o `onContextLost` do `scene.ts`, que também grava `mdd-erro`);
    o relatório sai antes de o jogo recarregar.
  A conta por quadro (`reports.frameTick`, chamada no `loop` do `frame.ts`) só guarda o intervalo num anel (`Float32Array` de 2048) e faz
  comparações: nada alocado por quadro (os dois tempos em ms ficam num `Float64Array`, porque um número quebrado numa variável do módulo vira um
  objeto novo a cada escrita); ~20 ns por quadro; a mediana sai a cada 10 s (ordenar a janela, ~3 KB).
- **O que vai** (um JSON de ~1 KB, nunca mais que ~3 KB): `tipo` (erro, congelou, lento, contexto), `mensagem` (até 300) e `pilha` (até 1,5 mil
  caracteres, sem o endereço do site), `versao` (o nome do cache do `public/sw.js`, posto no build pelo `vite.config.ts` como `__VERSAO__`;
  em desenvolvimento, `dev`), `sala` (o nome-chave) e `capitulo`, `estado` (tela inicial, carregando ou jogo, e pausa, caderno, gema, passagem,
  pergunta do dado, altar, dado queimando, giro de câmera, sem o dado; o `scene.ts` registra com `reports.attach` e só é lido na hora do
  relatório), `quadros` (mediana, p95 e o maior dos últimos 10 s, quantos; no congelou, `parado` = o quadro longo), `perfil` (qualidade/sombras/
  pixel, a resolução dinâmica e o limite de quadros, celular ou PC, o tamanho da janela, o `devicePixelRatio`, o idioma), `navegador` (só a
  família e a versão: «Android 14 · Chrome 131»), `aparelho` (o número aleatório de `players.ts`), `quando` e um `rid` (o número do relatório).
- **O que NÃO vai:** nome, e-mail, endereço IP guardado (a tabela não tem), o user-agent inteiro, o save, e nada do que o jogador escreveu (as
  anotações do caderno e do dicionário).
- **Só no jogo publicado:** o mesmo guarda das estatísticas (`statsOn`: github.io, fora de desenvolvimento e de teste automático; `?stats=0`
  desliga junto), e nunca em `?lab`, `?bench`, `?admin` ou `?vitrine`. **A opção** Configurações → Idioma → «Enviar relatórios de erro» /
  «Send error reports» / «Enviar informes de error» (`errReports`, ligada por padrão, guardada com as outras configurações), com uma nota
  curta nos três idiomas dizendo o que vai.
- **Os freios:** no aparelho, o mesmo tipo + mensagem só uma vez por abertura (congelou e lento: por sala), no máximo 5 por dia
  (`mdd-relatorios-dia`); cada relatório entra numa fila (`mdd-relatorios-fila`, até 8) e só sai dela quando o servidor responde: sem rede, ou
  se a página sumir no meio (a placa caiu e o jogo recarregou), vai na próxima abertura (4 s depois) ou quando a rede volta; o servidor ignora o
  repetido pelo `rid`. O pedido é `fetch` com `keepalive`, sem esperar resposta, e todo erro é engolido. No servidor: 20 por aparelho por dia e
  3000 por dia no total.
- **O Supabase:** `tools/supabase/relatorios.sql`, para o Pedro colar UMA vez no SQL Editor (as instruções estão no começo do arquivo; ele troca
  `SEU_EMAIL_AQUI` pelo e-mail do login dele só lá, nunca no repositório). A tabela `relatorios` com RLS, sem acesso direto para a chave pública;
  a função `relatar(p jsonb)` (security definer, a única que o jogo chama) confere tipos e tamanhos, segura o excesso e grava; ler, só o e-mail
  do administrador (a mesma regra do `jogadores.sql`); `limpar_relatorios(dias)` apaga os mais velhos (0 = todos), só para ele. Pode rodar de
  novo sem estragar nada (`if not exists`, `create or replace`).
- **A tela de administrador** (`?admin=1`, aba **Relatórios**; `?admin=1&aba=relatorios` abre direto; `src/ui/AdminRelatorios.tsx`): a lista
  do mais novo para o mais antigo (quando, tipo, mensagem, quantas vezes ela se repete, sala, o que acontecia, o aparelho abreviado, o
  navegador, a versão), os filtros por tipo, os testes escondidos (com «mostrar testes»), o detalhe ao tocar numa linha (perfil, quadros,
  pilha), **«Copiar para o Claude»** (um resumo em texto por grupo de tipo + mensagem, com o caso mais novo em detalhe e a pilha; dos marcados,
  ou de todos os da lista; sem o número do aparelho) e «Apagar os de mais de 30 dias» / «Apagar todos».
- **Testes:** `tools/verify_relatorios.mjs` (pede servidor; entra no `npm run verificar -- --tudo`), com todo pedido ao Supabase e ao
  GoatCounter interceptado: o caminho publicado forçado com `mdd-stats-force` (como os testes de players/stats; os relatórios forçados vão com
  `teste: true`), os campos, o repetido, a promessa, o limite de 5, a fila sem rede e na abertura seguinte, o congelou (e nada com a aba
  escondida e de volta ou a página congelada e retomada), o lento, a opção desligada, o desenvolvimento sem forçar, e a aba Relatórios com dados
  de mentira (filtro, repetidos, o texto copiado, apagar). Como o Chromium daqui desenha na CPU (quadros de 100 ms e picos de segundos de verdade),
  o teste troca os desenhos WebGL por nada: mede o detector, não o desenho. Desempenho: `verify_desempenho` nas salas 1 a 4 igual ao de antes
  (dentro do ruído).

## 149. O Peso chega e o dado pede o caderno: a página das faces (pedido do Pedro, 03/12; textos do narrador; feito em 03/12)
**Decisão (Pedro):** no fim do capítulo 1, logo depois de o dado voltar do altar do Tribunal com o Peso (§77), ele conversa um pouco e, **como no
começo do jogo** (o Vestíbulo, `vestibulo.ts`: «VOCÊ ABRIR LIVRO» e o caderno pulsando), pede para abrir o caderno, que abre **na página das
faces**, onde a interrogação da face 2 virou o IGUAL (§147). Só texto e ordem das falas; nenhum puzzle muda.
- **O IGUAL já foi visto, sempre.** A face só mostra o glifo com a face liberada E a palavra vista (`story/faceglyph.ts`). As duas coisas
  acontecem no mesmo instante, no brilho da cena (`scene.ts`, `once('glow')`: `progress.set('peso')`; `tribunal.ts`, fase `glow`:
  `ctx.seen('igual')`), 5 s antes de o dado voltar à mão. Além disso, o IGUAL é ensinado e exigido desde a sala 9 (A Balança; `verify_vocabulario`
  o põe em «exige» da Balança, da Lei Pequena, do Claustro, da Memória e do Tribunal) e está na lei da porta do Tribunal. O losango apagado
  não aparece nesta cena (só num jogo de teste que pule o altar sem passar pelo `seen`).
- **As falas do dado (glifos; todas do capítulo 1 e já vistas):**
  1. «IGUAL» (`igual`, alegre): a que já existe.
  2. «VOCÊ ABRIR LIVRO» (`voce abrir livro`, com o desenho `abrir`): **a mesma frase, com o mesmo desenho, do Vestíbulo**. O jogador a reconhece
     pela forma; é o eco do começo. Nada de palavra nova.
  3. «PLACA» (`placa`), olhando para a placa: a que já existe, **mudada de lugar**: vem depois do caderno (abaixo).
  Força de pista sobre o Escrivão: zero (nada entra na tabela de `HISTORIA.md` E2).
- **O pensamento, com o caderno aberto na página das faces** (não segura o jogo; o canal dos pensamentos do passeio, `thinkInBook`):
  «Agora são duas.» · «O símbolo que acendeu na parede.» / «Now there are two.» · «The symbol that lit up on the wall.» / «Ahora son dos.» · «El
  símbolo que se encendió en la pared.» A 1ª responde ao passeio do caderno («Só uma tem símbolo, por enquanto.», §147); a 2ª liga o glifo ao
  IGUAL da lei que ele viu acender. Não diz o que a face faz nem nomeia o Peso.
- **Os passos, para quem implementar:**
  1. Fase `done` do altar (`tribunal.ts`): o dado volta na face 2 (o brilho do §147) e diz «IGUAL» (alegre) · «VOCÊ ABRIR LIVRO» (`pic:
     'abrir'`) num só `dieTalk`, com o mesmo `delay: 0.4`. Sem `freeze` e sem `pin`: a cena do altar acabou de soltar o jogador.
  2. Quando o balão termina, **o aviso da folha nova (§78), não o `ui.setBookCall`**: o `bookCall` é o da 1ª abertura (abre o passeio guiado,
     escurece a tela e trava o olhar). O jeito: um campo novo no diário (por exemplo `newFace: 2`, guardado no save como o `newPage`) que faz o
     botão do caderno pulsar em dourado (no PC, com a tecla J embaixo), igual ao da folha nova.
  3. Ao abrir o caderno com o `newFace` marcado, ele abre **direto em `layout().facesAt`** (como o ramo do `newPage` em `book3d.ts`), apaga o
     campo e, ~0,6 s depois de a página assentar, mostra o pensamento. **Esse ramo vem antes do da CÓPIA** (§101): o caderno aberto logo depois
     de uma fala do dado abriria na cópia da fala. Se houver `newPage` e `newFace` juntos, a folha dela vence e o `newFace` continua pulsando.
     (Opcional, do cenógrafo: na 1ª vez, o cartãozinho do IGUAL entra a tinta, por cima da interrogação.)
  4. Ao fechar o caderno: «PLACA» e `dieLook(PLATE_AT, 4)`, e o `nudge` de antes (olha de novo a cada 25 s).
  5. **Se o jogador não abrir:** o botão continua pulsando até ele abrir (passa de sala, de capítulo e de save), **sem repetir a fala** (no
     Vestíbulo o dado repete a cada 8 s porque ali o passeio é obrigatório; aqui não). Para a porta nunca depender do caderno, se ele não abrir
     em ~10 s o dado diz «PLACA» mesmo assim (uma vez só); se ele abrir o caderno depois, fechar não diz «PLACA» de novo.
  6. Jogo carregado com o Peso já ganho (`skip()`, `toDone()`): nada disso (sem `newFace`).
- **Para depois:** o mesmo campo (`newFace: n`) serve aos altares dos outros capítulos (o Eco no fim do capítulo 2); os pensamentos de cada um
  ficam com o narrador na hora (o 1º seria «Agora são três.»).
- **Como ficou (03/12):** `story/diary.ts` (`newFace`, `setNewFace(n)`, `readFace()`; vai no save com o resto do diário); `App.tsx` (o botão do
  caderno aparece e pulsa com `newFace` como com `newPage`, com a tecla embaixo no PC); `book/book3d.ts` (o ramo da face nova, depois do da folha
  dela e antes do da cópia; os pensamentos por face em `FACE_THOUGHT`, só o 2 por enquanto: o Eco ganha a linha dele lá); `rooms/tribunal.ts`
  (fase `done`: «IGUAL» · «VOCÊ ABRIR LIVRO»; quando o balão some, `setNewFace(2)`; o estado `call` (talk, wait, open, idle) diz a PLACA ao guardar
  o caderno ou depois de 10 s sem abrir, uma vez só); `__mdd.newFace()` para os testes. Conferido no navegador (Playwright): as falas, o pulso
  sem o escurecer do `bookCall`, a abertura nas faces com o IGUAL e o pensamento, a PLACA e o olhar ao guardar, o caminho sem abrir (PLACA aos
  ~10 s, nada repetido, o pulso depois de recarregar e em outra sala), o Peso já ganho (`skip`) sem nada, e a folha dela vencendo a face nova.
  Vídeo: `docs/videos/tribunal_peso_caderno.mp4` (a cena do altar acelerada); a página: `docs/videos/tribunal_peso_caderno_faces.png`.
- **A face entra a tinta (o opcional do passo 3, aprovado pelo Pedro; feito pelo `cenografo` em 05/12):** na abertura pela face nova, o cartão
  dela começa como a interrogação de antes e, com o caderno assentado e um respiro (0,35 s), entra a tinta em 1,2 s: a interrogação e a borda
  tracejada somem enquanto o cartão colado assenta (0,35 s), e o glifo se escreve **traço por traço, na ordem da escrita** (a mesma do fogo que
  corre na frase acesa, §56), com o trecho recém-escrito **preto-azulado** (a tinta ferrogálica sai assim da pena e seca parda) e uma gota de 2 × 2
  na ponta; nos últimos 0,1 s o molhado seca no tom da tinta de sempre. O pensamento («Agora são duas.») vem 0,35 s depois. Só uma vez por face:
  o `newFace` já é lido ao abrir, então a próxima abertura mostra o cartão pronto; **virar a folha ou guardar o caderno no meio completa calado**
  (o cartão sai pronto). Genérico: qualquer face com glifo (o Eco do cap. 2 usa o mesmo, palavra composta inclusive).
  Desempenho: por quadro, só o cartão (29 × 29 px) é refeito no canvas da página, sem alocar nada: o papel embaixo dele é guardado uma vez
  (a página sai sem o cartão, `view.inkCard`) e reposto antes de cada quadro, a interrogação é um canvas feito uma vez, e o glifo é um plano de
  traços medido uma vez (`font.ts`: `glyphStrokes`/`wordStrokes` + `drawStrokes`, que desenha um trecho [f0, f1]; o `drawGlyphPart` do fogo
  passou a usar os mesmos, e o trecho parcial cai agora exatamente nos pixels do traço inteiro). Código: `pages.ts` (`faceCardRect`,
  `drawInkCard`, `drawQCard`), `book3d.ts` (o `ink`, o `inkFrame`, o `dropInk` no `startFlip` e ao guardar). Testes: `__mdd.setNewFace(n)` e
  `__mdd.bookInk()`. Vídeo: `docs/videos/igual_tinta.mp4`; o quadro do meio: `docs/videos/igual_tinta_meio.png`.


## 150. O caderno mais velho e mais objeto: acabamento sem mudar a estrutura (pedido do Pedro, 03/12; feito pelo `cenografo`)
O mesmo caderno (as mesmas partes, folhas, tamanhos, toques, abertura e virada); só o acabamento, para ele parecer o caderno DELA, achado
no Vestíbulo e usado muito (§34), e ler como um objeto de couro e papel:
- **A capa** (`bookart.ts`): couro vinho mais escuro e mais pardo onde envelheceu (pátina), grão com relevo (o pixel em cima de cada poro pega
  luz), beiradas e quinas ESFOLADAS (o couro fica pardo e fosco onde as mãos pegam), uns vincos tortos, a luz assada de cima à esquerda e a
  quina do papelão com luz em cima e sombra embaixo. O OURO GASTO À MÃO: a folha de ouro varia de tom e saiu nas beiradas e em manchas (onde
  saiu, fica só o sulco da gravação); o título (LEMBRAR) e o emblema, no meio, quase inteiros. Um pedaço da beirada de baixo CHAMUSCADO (o
  caderno ficou perto demais de um braseiro: a Casa é do Fogo). As cantoneiras de latão oxidadas, com uma batida e um fio de azinhavre.
  A lombada: as nervuras esfoladas e o ouro junto delas quase sumido; o pé e a cabeça puxados até o pardo. O emblema e o fundo do caderno
  (o dado aberto com os 21 furos, §69) não mudaram de desenho; o ouro da face completa no fundo continua inteiro (é sinal, não enfeite).
- **O miolo visto de lado**: as folhas uma sobre a outra (umas saem um tico, umas frestas), amareladas e mais sujas perto das capas. Antes a
  textura corria de lado nas beiradas do corte e do lombo; agora o UV delas gira e as linhas valem nas quatro beiradas (vê-se ao abrir e ao fechar).
- **O papel** (`pages.ts`): as fibras viraram fios curtos e tortos (antes, uma grade diagonal: cara de gerado); as manchas grandes mais
  calmas; a beirada oxida AMARELANDO (não só escurecendo); a mancha de água no canto de baixo de fora, com a marca da maré (a mesma mancha
  atravessa as folhas, como num caderno que molhou); o mofo em manchinhas redondas e moles (nunca ponto quadrado: não pode parecer glifo).
- **As pautas**: as folhas onde se escreve corrido (o relato e as folhas dela, os textos, as anotações) ganham a mesma pauta azul-acinzentada
  desbotada, fraca (o texto continua a coisa mais escura da folha); o índice, os símbolos e as faces ficam lisos.
- **Os títulos**: o fio embaixo de cada título termina num rabicho de pena em onda (aberto: argola ou ponto na ponta seria coisa de glifo); o
  índice ganhou o mesmo fio e um losango no fio de baixo.
- **A guarda** (o avesso da capa): o mesmo padrão de losangos, agora IMPRESSO e apagado (a tinta pegou desigual e gastou em manchas), com a
  beirada do papel escurecida pela cola. (Um papel marmorizado foi tentado e saiu: os veios liam como curvas de nível, e o caderno tem mapa.)
- **Desempenho** (§144): nenhuma textura cresceu, nenhuma luz, nenhum desenho por quadro, nenhum material
  novo para montar no jogo (o livro é montado no carregamento). Medido com CPU 4x mais lenta (mediana de 7, só a arte): a capa custa 49 ms em
  vez de 26 (uma vez, no carregamento), o papel novo 58 ms em vez de 49 (uma vez por folha); mas o que se repete ficou mais barato: redesenhar
  a folha do índice 3 ms em vez de 13 (a guarda era refeita pixel a pixel a cada redesenho; agora é desenhada uma vez), o fim do caderno 1 ms em
  vez de 19, e a placa das gemas, na cena da gema, 6 ms em vez de 15 por quadro (o couro dela também é feito uma vez). E os papéis de todas as
  folhas são feitos de antemão, um por vez, quando o navegador está à toa (`warmPaper`), para a 1ª virada até uma folha não pagar o papel
  dela no meio da animação (na virada de 4 folhas, celular emulado, CPU 4x: pior quadro 89 ms em vez de 189).
- **Os três acertos do Pedro (03/12, depois de ver):** (1) a MIRA some enquanto o caderno está fora (`App.tsx`, com `bookOut`) e volta quando
  ele é guardado, no PC e no celular: ela ficava no meio do livro aberto, na dobra. (2) As FITAS marcadoras saíram de vez (malha, material e
  textura): eram enfeite sem uso. (3) A DOBRA: entre as duas páginas aparecia uma fresta de couro vermelho, com uma faixa listrada
  vermelho-ouro em cima e embaixo. Agora uma calha de papel em V cobre só a folga entre os papéis (as páginas e os toques não mudam) e afunda
  na dobra escurecendo, uma sombra suave por cor de vértice, sem textura; na contracapa ela continua a guarda vinho, e no fim do caderno (a
  parte dura com as gemas) não aparece. O cabeceado virou um cordão fino de linha torcida no vinho escuro do couro, afundado na dobra.

## 151. Os panos com peso: balançam, não atravessam a parede e queimam no pano deformado (pedido do Pedro, 03/12; feito pelo `cenografo`)
Pedido: «os panos precisam de alguma física; não precisa ser perfeito como o manto do Escrivão, mas têm de se mexer, não parecer colados na
parede, e funcionar pendurados numa viga, sem parede, balançando soltos». Antes, cada pano (os de BOATO que o Fogo queima, os estandartes, os
livros cobertos da Biblioteca, o trapo da entrada do Pano) era uma placa rígida colada a 6 cm da pedra.
- **O pano** (`src/scene/hangcloth.ts`, `HangCloth`): uma grade de 6×8 pontos (Verlet), a fileira de cima presa na vara. Gravidade; vizinhos
  de lado, diagonais e de dois em dois seguram a forma (quase não dobra), as colunas não esticam mais de 3%, e uma mola fraca o puxa para a
  forma de repouso: os símbolos tecidos são pista de puzzle e continuam legíveis (o balanço é de 3 a 10 cm na barra dos panos de parede).
  A luz das dobras é metade da normal de repouso: com a paleta fixa, cada quadradinho da grade virava uma faixa diagonal por cima do bordado.
- **O ar de cada sala:** dentro de casa, uma corrente fraca que sai da parede e anda um pouco de lado, em rajadas, com momentos de calma em que o
  pano assenta (`wind`: 0,2 por padrão; 0,15 na ala do papel da Biblioteca; 0,3 nos Banhos, que têm furos no teto; 0,45 num pátio aberto). O
  trapo da entrada do Pano tremula mais (o braseiro aceso embaixo, `heat`); o que está queimando também. No **Claustro do Vento** os
  estandartes recebem o MESMO vento das folhas secas (`sim.setWind`), e viram com ele: o pano só repete o que o cata-vento e as folhas já dizem.
- **Quem passa empurra o ar:** o jogador que anda perto (a velocidade dele, caindo com a distância) e o corpo dele (um cilindro de 34 cm) mexem o
  pano; o dado que voa perto o empurra (uma esfera do tamanho dele).
- **Parede atrás** (padrão): um plano o segura a 2,5 cm da pedra (não atravessa, não fica colado). **Solto** (`free`): sem parede, balança para
  os dois lados até `free` metros do prumo: os estandartes dos Que Dizem o Mesmo (entre colunas, 0,6 m) e os do Claustro (dentro da gaiola, 15 cm,
  longe das barras). Uma viga de teste com um pano solto só na sala de teste (`?lab=1`, `rooms/lab.ts`); nenhuma sala do jogo ganhou pano novo.
- **A queima** segue o pano deformado: o material (o mesmo programa para todos os panos, `pano-queima`: nada se monta no meio do jogo) apaga o
  que está abaixo da linha do fogo, com a borda irregular, um fio em brasa e a faixa chamuscada acima; as três chamas andam na borda do pano de
  verdade (`at`). O resto não mudou: a palavra talhada embaixo só aparece com o pano meio queimado (continua escondida por visibilidade, o
  balanço não a mostra), o teste do dado de Fogo continua no plano de repouso (folga de 0,5 m para a frente e para trás, maior que o balanço),
  o pano volta inteiro e no prumo quando o jogador sai da sala ou a Casa pendura de novo, e pano e vara continuam `noCollide` (§124).
- **O custo (§144):** 48 pontos, duas voltas de restrições por passo de 1/60 s (no máximo dois passos por quadro), tudo no lugar, nada alocado
  por quadro, nenhuma luz nova, a esfera de recorte fixa. O pano só anda se foi DESENHADO no quadro anterior (fora da tela, numa sala escondida
  ou atrás da névoa, congela), congela a mais de 18 m, e sem vento e parado por ~1 s dorme. Medido no celular emulado (Pixel 7, CPU 4x),
  olhando para os panos: a simulação custa 0,15 ms por quadro nos Banhos (1 pano), 0,15 no Pano, ~0,4 na Biblioteca (4 a 5 livros à vista)
  e ~0,4 no Claustro (3 a 4 estandartes), contra um quadro de ~25 ms; `?panofisica=0` (só em desenvolvimento) desliga a simulação para
  comparar, e `__panos()` mostra cada pano e o custo. No `verify_desempenho` (antes → depois, mediana do trabalho do quadro, nesta máquina
  carregada: ruído de ±5 ms): Banhos 33,9 → 32,6; Pano 40 → 34,8; Biblioteca 41,6 → 40; Claustro 29,1 → 32,6; nenhum material montado
  jogando (o Pano tinha 1 antes).
- Vídeo: `docs/videos/panos_fisica.mp4` (15 s, quadro a quadro: o estandarte dos Banhos, o vento do Claustro virando, o Fogo queimando o pano
  da porta do Pano, o pano solto na viga da sala de teste); quadros: `docs/videos/panos_fisica_queima.png`, `docs/videos/panos_fisica_viga.png`.

## 152. O HUD quieto nos momentos de roteiro: sem mira, sem fantasma do dado, sem aviso (pedido do Pedro, 03/12)
**Pedido (Pedro):** nos momentos de ROTEIRO, em que o jogador fica segurado ou o dado fala por roteiro (pegar o dado e o caderno no começo, a
conversa do dado depois do Peso no altar do Tribunal, §149, a cena da gema, a passagem, as cenas), a tela fica LIMPA: a mira e o FANTASMA do dado
(a prévia de onde ele seria posicionado, que continuava "rodando ao fundo") somem enquanto o momento dura e voltam depois. É a regra das cenas
do §47 («travar o olhar e esconder a mira») levada a tudo o que é roteiro, e a mesma do caderno na mão (§150).
- **Uma condição só: `hudQuiet()`** (`scene.ts`, junto de `lookLocked` e `busy`). Vale quando: não se está jogando (tela inicial,
  carregamento) ou o jogo acabou; as cenas que travam o olhar (`lookLocked`: a abertura, a cena travada do dado caído, `freeze`/`pin` das salas,
  o dado no centro da tela, o caderno achado, a gema, o altar, o giro de câmera, a passagem); a conversa que segura o jogador (`block: true`);
  o caderno fora da bolsa e o passeio guiado; a pergunta do dado, já desde o tremor na mão; as faixas de cinema; a cena de sala que se pula
  (`ctx.cutscene`); e a FALA DE ROTEIRO SEM TRAVA: `ctx.dieTalk(..., { quiet: true })` deixa o HUD quieto até a fala acabar, sem segurar o
  jogador. Hoje só a do Peso no Tribunal a usa («IGUAL» · «VOCÊ ABRIR LIVRO»): o §149 decidiu que ali o jogador já está solto (sem `freeze` nem
  `pin`), então o HUD fica quieto sem mudar o controle, emendado na cena do altar, e volta quando o caderno começa a pulsar.
- **O que ela esconde:** a mira (`onCine` → `cine` no `App.tsx`), a anotação da palavra sob a mira e a tira de leitura, os botões do dado no
  celular, o fantasma do dado (`frame.ts`: some no mesmo quadro, sem esperar o cache da mira, que antes só respeitava `busy` e por isso
  aparecia no dado no centro, na passagem e na fala do Peso), o realce da mira de Fogo e o aviso de ação (o texto «E · ...» e o botão AGIR).
- **O que ela NÃO esconde:** os balões comuns do dado (murmúrios, os desenhos das palavras, os comentários, a alegria depois do caderno), em que
  o jogador segue no controle; o dado queimando (a resposta de 0,3 a 1,5 s ao arremesso do próprio jogador: a mira piscaria a cada braseiro); e,
  na cena travada que ESPERA uma ação (`pin`), o aviso dela («Pegar o dado», «Pegar o caderno»), porque é a ação que a cena pede (a mira some ali
  desde o §47).
- **Nada mudou de tempo nem de controle:** só o que se vê. O que a tecla E faz em cada momento é o mesmo de antes (o aviso some, a ação não).
  A condição é só leitura de estado (sem alocar nada por quadro; o relógio só é lido enquanto há uma fala de roteiro marcada).
- **Para depois:** a fala do altar dos próximos capítulos (o Eco no fim do capítulo 2) usa o mesmo `quiet: true`.
- **Conferido no navegador (Playwright, PC 1280×720 e celular deitado com toque):** a mira (o elemento `.crosshair`), o fantasma
  (`__mdd.hud()`, novo) e o aviso de ação amostrados a cada ~0,13 s durante e depois de cada momento: a abertura inteira até pegar o dado
  («Trancada.», a cena do poço, o dado caído, a conversa no centro e «Pesa como se me conhecesse.»), pegar o caderno até o passeio guiado, a
  cena do altar e a fala do Peso, a 1ª gema e a pergunta do dado. Depois: nenhuma amostra com mira, fantasma ou aviso durante (fora a folga de
  um quadro no começo de cada trecho, o tempo de o React redesenhar), e os dois de volta depois, nos dois aparelhos, sem erro de página. Antes
  da mudança (o mesmo teste no código anterior): a mira aparecia em «Trancada.» e nas conversas que seguram, mira e fantasma na fala do Peso
  inteira e no tremor da pergunta. Fotos (fora do git): `docs/videos/hud_tribunal_fala_do_peso_{antes,depois}.png`,
  `hud_porta_trancada_{antes,depois}.png`, `hud_pergunta_tremor_{antes,depois}.png`.

## 153. O céu do Claustro no infinito: a cúpula que anda com a câmera e a névoa acima das paredes (bug do Pedro, 03/12; feito pelo `cenografo`)
**Bug (Pedro):** «o céu que existe na sala que tem o teto aberto tá bem abaixo do restante». A única sala sem teto do jogo é O Claustro do Vento
(`FireSpec.sky`; Os Que Dizem o Mesmo, na reserva, é o mesmo claustro). Os furos redondos, os óculos e as janelas têm teto e o disco de céu no
fim do tubo: conferidos (Cisterna, Lousa, Banhos), estão certos e não mudaram.
- **Por que acontecia (duas causas).** (1) A NÉVOA: os véus do `mistBank` (a mesma cor do céu) boiavam com o centro entre 4,9 e 8,3 m e até 7 m
  de altura, ou seja, desciam até ~1,5 m, para dentro das galerias e NA FRENTE das paredes. Da entrada, olhando o pátio, o que se lia como
  "céu" era essa névoa, abaixo do topo da parede do fundo (o céu de verdade, ali, nem aparecia). (2) O CÉU: era uma placa plana de nuvens 10 m
  acima das paredes, de 54 × 60 m. De baixo, as listras entravam em perspectiva como um forro; e, perto das paredes, a placa passava do
  alcance da câmera (40 m) e era cortada, então o céu virava uma tampa baixa colada no topo delas, com uma fresta escura em cima do muro.
- **O que mudou.** O céu virou uma CÚPULA (`src/scene/sky.ts`, `openSky`): meia esfera com degradê por cor de vértice (a névoa clara do §99:
  `#9896aa` no horizonte, a cor da placa antiga logo acima, quase branco no zênite), sem textura, que anda com a câmera (vai para o olho na
  hora de desenhar: sem paralaxe, lê-se infinitamente longe) e é desenhada na profundidade máxima, depois das malhas opacas: só pinta onde
  nada foi desenhado. Por isso nunca corta parede, aro ou telhado e não depende do tamanho da sala. O pós-processo a trata como fundo (sem
  oclusão de ambiente nem contorno no meio do céu). Não é alvo de mira nem de raio (gotas, poeira do teto, oclusão de leitura), não entra
  na planta e apaga no escuro da Casa como as janelas (`lightEnv`). A névoa subiu: centro entre H + 3,5 e H + 5,5, véus de 3,5 a 6 m; a borda
  de baixo, com o balanço, fica ≥ 20 cm acima do topo das paredes. Ela continua passando pela abertura (contra o céu), nunca na frente das
  paredes nem embaixo dos telhados das galerias.
- **A regra (para toda sala com céu à vista, de qualquer capítulo):** o céu fica no infinito (`openSky`, nunca uma placa a uma altura); o que
  boia "no céu" fica inteiro acima do topo das paredes; aberturas fechadas (furos, óculos, janelas) seguem com o disco/placa de céu no fim do
  tubo, que já é plano e sem textura.
- **Intocado:** os braseiros, os estandartes nas gaiolas, os fogaréus, as tochas da C6 e os frisos, as frases, o vento e as fagulhas, a luz do
  pátio (`kit.light` em H + 2) e todos os tempos. Nenhuma luz nova; uma textura a menos (a de nuvens, 64 × 64); o mesmo número de desenhos (a
  cúpula no lugar da placa).
- **Conferido:** vazamento (a cúpula pintada de vermelho, vista das salas vizinhas pela porta e de dentro do Claustro: só aparece na abertura
  do pátio); Playwright PC 1280×720 e celular 844×390 com toque, sem erro de página. Fotos (DSF 2):
  `docs/videos/ceu_{antes,depois}_claustro_{entrada,zenite,fundo,diagonal,galeria,volta}_pc.png` e `..._{entrada,fundo,diagonal}_cel.png`.

## 154. A neblina que desce no Claustro do Vento: ondas de névoa pela abertura, com o vento da sala (pedido do Pedro, 04/12; feito pelo `cenografo`)
**Pedido (Pedro):** na única sala sem teto, uma névoa que DESCE do céu para dentro da construção pela abertura, visível e mexendo como fumaça;
lida claramente como névoa e nunca como céu (o bug do §153 era uma névoa cor de céu na frente das paredes, lida como um céu baixo).
- **Como é:** fiapos de névoa rolam por cima da borda das paredes do lado de onde o vento vem (a parte de baixo do tufo fica escondida atrás do
  topo da parede e vai aparecendo à medida que ele entra: escorre pela borda), descem devagar, deitam em cima dos telhados das galerias (a
  metade de baixo some no telhado), escorrem para o pátio (o lugar mais baixo), afinam ao descer no poço e se desfazem antes da altura do olho.
  Metade da onda cai direto do céu, em cima do pátio. Densa no alto e na abertura; rala abaixo de ~4,5 m; some de vez por volta de 3,5 m.
- **Em ONDAS:** uma onda (de 60 a 90% dos fiapos) chega em ~4 a 6 s, desce e se desfaz em ~15 a 20 s; quando o último fiapo dela some, o ar
  fica limpo de 4 a 10 s; vem a próxima (tamanho, força e pausa sorteados).
- **Com o vento da sala:** cada fiapo segue o MESMO vento das folhas, do cata-vento e dos estandartes (`lvx`, `lvz` de `buildWind`), com um
  pouco mais de inércia (~1 a 2 s), um redemoinho lento e rajadas: quando o vento vira, a névoa faz a curva. Só lê o vento; não muda nada nele.
- **Para ler como névoa e não como céu:** cada fiapo é um tufo com ruído que se retorce por dentro (a textura de ruído anda devagar), a barriga
  fria (`#7c789c`) e a crista clara na luz de cima (`#f2eefc`), e no fundo do poço o topo perde a luz e o tufo fica todo na cor da barriga. A
  transparência é em PONTILHADO, como a fumaça das tochas: a densidade decide quantos pixels da tela o tufo cobre (o padrão 4 × 4) e cada
  pixel coberto mistura 72% de névoa. Uma transparência lisa não funcionava: contra o céu claro, na paleta fixa, a mistura só mudava de cor
  onde passava do meio entre duas cores (manchas de borda dura) e, no meio do caminho, caía no verde-acinzentado da tabela. As duas cores foram
  escolhidas contra a paleta: misturadas com o céu e com a pedra caem nos cinza-lilases. Sem lado quente: no capítulo 1 o quente é o fogo e a
  escrita (DIRECAO_DE_ARTE.md §4.1) e lá fora não há sol (§100); uma névoa alaranjada se leria como brasa.
- **O céu, de passagem (§153):** o degradê da cúpula ficou um pouco mais lilás perto do horizonte (`#a8a4c0` → `#c4c1cf`): os tons entre
  `#8e8ca8` e `#b8b4cc` caíam no verde-acinzentado e o céu tinha um anel esverdeado atrás da neblina. A regra do §153 continua: o céu no
  infinito, nenhum véu chapado na frente das paredes.
- **O puzzle (nada muda):** a neblina não esconde o que se lê ou se acerta. Nunca entra embaixo dos telhados das galerias (onde estão as frases,
  a porta, o nicho da gema C6 e as tochas de parede); abaixo de ~4 m é quase nada e não passa de ~3,5 m (os braseiros, os fogaréus, a estela a
  1,95 m e o cata-vento até 3,35 m ficam abaixo dela); some perto do cata-vento e das cinco gaiolas dos estandartes, afina para 35% na faixa dos
  frisos da C6 (a 3,9 m) e some perto da câmera (de ~1 a ~3 m). Apaga no escuro da Casa. Não é alvo de mira nem de raio (leitura, gotas). O
  vento, os tempos, as fagulhas e as faixas não mudaram (`verify_vento`, `verify_dizem_mesmo` iguais).
- **O custo (§144):** um desenho (as instâncias de um quadrado virado para a câmera), um material (montado no carregamento, com o resto), uma
  textura de ruído de 64 × 64 feita uma vez, nenhuma luz, nada alocado por quadro. 26 fiapos no PC (22 na qualidade média), 14 no celular e na
  qualidade baixa (18 no celular na alta). Entre as ondas a malha nem é desenhada; só anda com a sala ativa e só manda dados para a placa se
  foi desenhada no quadro anterior. No celular emulado (Pixel 7 deitado, CPU 4x, máquina carregada; ruído de vários ms), sem → com neblina:
  `verify_desempenho` da sala 21 (mediana / p95 do trabalho do quadro, duas rodadas cada) 32,1 / 69,9 e 34,8 / 73,2 → 36,5 / 71,0, 36,1 / 65,2
  e 35,7 / 65,8; chamadas 580 → 581; nenhum material montado jogando. No pior caso (uma onda cheia, olhando para a abertura e em volta):
  25,1 a 28,3 / 40,9 a 45,9 → 22,5 a 30,4 / 36,9 a 48,9; a lógica das salas 0,9 → 0,9 a 1,25 ms (mediana). Os picos isolados (nas duas versões)
  são do SwiftShader desenhando na CPU: nenhum programa nem textura novos neles. (O Claustro já passava do orçamento de p95 nesta máquina antes
  da neblina: 75,4 na medição de antes.) `?neblina=0` (só em desenvolvimento) desliga para comparar; `__neblina` (estado, `wave()`, `clear()`).
- **Arquivos:** `src/scene/neblina.ts` (`descendingFog`), ligado em `buildWind` (`rooms/chapter1b.ts`); `fx.ts` exporta o relógio, a névoa
  e o pontilhado comuns; o degradê do céu em `sky.ts`.
- **Conferido:** Playwright PC 1280×720 e celular 844×390 com toque, sem erro de página; `npm run verificar -- --tudo` («tudo certo»).
  Vídeo: `docs/videos/neblina_claustro.mp4` (22 s, quadro a quadro a 30 fps: a onda rola pela borda do fundo, desce pela abertura, o vento vira
  quatro vezes e o cata-vento junto, e a onda se desfaz com o olhar no pátio). Quadros (DSF 2): `docs/videos/neblina_claustro_borda.png`,
  `neblina_claustro_cima.png`, `neblina_claustro_olho.png` (na altura do olho: a lei da estela, os braseiros, os estandartes e o cata-vento
  limpos, a névoa em cima) e `neblina_claustro_olho_cel.png`.
- **Segunda passada (pedido do Pedro, 04/12, com uma imagem de referência: um salão tomado por névoa azulada, as colunas sumindo ao longe, uma
  camada fina no chão e as chamas brilhando através dela): «a névoa tem de descer mais, entrar de verdade na sala e se espalhar».**
  - **A névoa do ar da sala** (`Room.haze`, calculada no pós-processo, `post.ts`): para cada pixel, quanto do raio do olho até ele passa DENTRO
    da caixa do Claustro (x de −9 a 9, z de −18 a 2, de 0 a H + 1) e quanta névoa há nesse trecho, sem amostrar: uma camada fina constante
    (0,006/m), a que engrossa para o alto até o topo das paredes (0,075/m em y = H, escala de 1,5 m: na altura do olho ~0,003/m) e uma camada
    rente ao chão (0,07/m no chão, escala de 0,25 m). As três têm integral exata ao longo do raio. A cor vai de `#4a4862` embaixo a `#827e9e`
    perto da abertura (mais escura que o céu: o alto das paredes some num cinza-lilás, nunca na cor do céu: a regra do §153). Em degraus de
    pontilhado; o contorno some junto com a névoa. O CÉU não recebe névoa (misturado a ela, caía no verde-acinzentado da paleta): contra o
    céu, a névoa são os fiapos.
  - **O que brilha atravessa:** a névoa de um pixel cai até 85% conforme o brilho dele (o canal mais forte acima de 0,5): os braseiros, as
    chamas e as tochas, o fogo dos frisos, a escrita acesa e a brasa dos soquetes aparecem quase inteiros dentro da névoa, como a chama azul da
    referência; a pedra some com a distância.
  - **Só no Claustro:** a caixa corta o raio. De uma sala vizinha, só o trecho visto dentro do Claustro fica enevoado; fora das salas em que o
    Claustro está ativo, o pós-processo nem entra na conta (`uHazeOn = 0`). A névoa comum da sala (a que escurece o longe) não mudou.
  - **As ondas:** quando uma onda entra, a névoa do ar engrossa até 45% (sobe em ~4 s) e clareia devagar (~8 s) depois que ela se desfaz
    (`fog.level()` em `neblina.ts`).
  - **Os fiapos descem mais:** o centro de um fiapo vai até 2,5 m no pátio (era 3,2); eles afinam menos ao descer; ralos perto do olho no meio
    aberto do pátio, mas somem antes da altura do olho perto da estela e do cata-vento (raio de 1,5 m, abaixo de 3,6 m), das gaiolas, dos cinco
    braseiros (0,9 m, abaixo de 2,9 m) e dos três fogaréus (0,7 m, abaixo de 2,9 m), e perto da câmera.
  - **O que se lê (a conta, na altura do olho):** a 4 m (a lei da estela), a névoa tira ~3% do contraste; a 13 m (as frases das paredes vistas do
    outro lado do pátio), ~10%, 15% no pico da onda; a 19 m (a frase da porta vista da entrada), ~16%, 22% no pico; os frisos da C6 vistos do
    pátio, ~8% a 11% (e acesos atravessam quase inteiros). Conferido nos quadros do celular: a lei, as placas das paredes, os braseiros, os
    estandartes e o cata-vento se leem.
  - **O custo:** é conta por pixel no passe que já existe (uma leitura de profundidade, a caixa e três exponenciais), sem desenho a mais. No
    `verify_desempenho` (celular emulado, CPU 4x; mediana / p95 do trabalho do quadro, sem → com névoa e fiapos, `?neblina=0` desliga os dois):
    Claustro 32,6 / 63,4 e 31,1 / 62,1 → 33,6 / 66,0 e 34,7 / 61,3; as vizinhas (O Fogo que Corre 24,6 / 78,5 e 21,7 / 76,2 → 27,1 / 79,5 e
    26,0 / 74,1; a Antecâmara Fria 26,7 / 46,5 e 28,3 / 45,5 → 28,0 / 45,0 e 26,1 / 44,7): dentro do ruído desta máquina. Nenhum material
    montado jogando; chamadas 580 → 581 (uma rodada mediu 680 no Claustro, um pico que não se repetiu e não é da névoa, que é um desenho só).
  - Vídeo: `docs/videos/neblina_claustro2.mp4` (20 s, quadro a quadro, 30 fps). Quadros (DSF 2): `neblina_claustro2_cima.png`,
    `neblina_claustro2_olho.png`, `neblina_claustro2_patio.png` (do meio do pátio para as frases da parede da esquerda); celular:
    `neblina_claustro2_olho_cel.png`, `neblina_claustro2_patio_cel.png`.
- **Terceira passada (Pedro, 04/12: «a névoa do ar está leve demais; pode engrossar, não se preocupe com o puzzle»).** A névoa do ar ficou bem
  mais grossa: constante 0,022/m (era 0,006), a do alto 0,14/m no topo das paredes (era 0,075) com escala de 1,8 m (era 1,5: desce mais), a
  do chão 0,12/m com escala de 0,3 m; a onda engrossa até 70% (era 45%). As paredes e colunas do fundo afundam na névoa como na referência; o
  que brilha continua atravessando (a mesma regra dos 85%), o céu continua sem névoa e o alto das paredes continua num cinza-lilás mais
  escuro que o céu (§153). Custo: o mesmo (só números). **Contraste perdido na altura do olho (normal → pico da onda), para o registro do
  `enigmista`:** a 4 m (a lei da estela) ~12% → 19%; a 13 m (as frases das paredes do outro lado do pátio) ~34% → 50%; a 19 m (a frase da
  porta vista da entrada) ~45% → 64%; os frisos da C6 vistos do pátio ~28% → 43% apagados, ~5% a 8% acesos. É acima do limite de leitura que
  eu tinha posto na segunda passada, por decisão do Pedro: de longe, a pedra e as placas apagadas viram silhueta; de perto (a menos de ~6 m)
  tudo se lê. Quadros (DSF 2): `docs/videos/neblina_claustro3_patio.png`, `docs/videos/neblina_claustro3_cima.png`.

## 155. O kit da interface: pedra pintada, a estela, as folhas do caderno e a palavra que acende (pedido do Pedro, 04/12; feito pelo `cenografo`)
O Pedro achou a tela inicial e a pausa (com as Configurações, os espaços etc.) **genéricas**, sobretudo as caixas. A auditoria (capturas
`docs/videos/ui_antes_*.png`, PC 1280 × 720 e celular 844 × 390, DSF 2) achou: todas as caixas eram o MESMO retângulo cinza com chanfro uniforme
e fundo de pontinhos; os botões, retângulos de borda CSS iguais; o escolhido, uma borda dourada com dois quadradinhos (cara de foco de
navegador); o ajuste, uma barra de progresso segmentada; na pausa do celular, "Reiniciar a sala" e "Voltar à tela inicial" quebravam em duas
linhas; os botões dos espaços tinham 27 px de altura no celular; e **um defeito de toque**: na confirmação "Apagar este jogo?", tocar em
"Apagar" não fazia nada (a plaquinha crescia ao ganhar foco, com os pontinhos `::before/::after` entrando no fluxo, e o toque caía no vão).
A fonte não mudou (é a do jogo); os textos, as opções, as funções e os três idiomas também não.

**O kit** (`src/ui/uikit.ts`): as peças são **pintadas pixel a pixel uma vez**, no tamanho exato de cada uma, e entram como fundo estático
(PNG em memória; um único `ResizeObserver` repinta só quando o tamanho em pixels de arte muda, e o mesmo tamanho sai do cache). Nada se redesenha
por quadro; com o menu fechado não sobra nada. O pixel do kit é o **pixel da letra dos menus** (`--kp` = `--fm` / 10, `kitPx()` em `scale.ts`):
no celular deitado dá ~200 linhas, como o jogo. Cada peça tem uma semente (o nome dela): a pausa é sempre a mesma pedra, com as mesmas lascas.
- **Pedra** (o mundo, a Casa): ardósia com veios deitados, a quina de cima clara e a de baixo escura com o chanfro talhado à mão (a largura
  varia), cantos **lascados** cada um de um jeito (a pedra recém-quebrada mais clara), mossas na beirada, uma ou duas trincas tortas que nascem
  da borda, umidade embaixo, o sulco talhado por dentro (gasto em trechos) com o rabicho de pena nos cantos, e a sombra dura projetada.
- **A estela** (tela inicial): a mesma pedra com forma de estela (capitel em dois degraus em cima, pé mais largo), mais clara em cima e à
  direita (a luz que desce do poço) e com **musgo** onde essa luz bate. As opções saíram das plaquinhas e são **palavras talhadas** nela.
- **A palavra talhada que acende** (estela, pausa, idioma): marfim (o marfim das frases acendíveis apagadas, §57) com um sulco fraco embaixo;
  a escolhida **acende como as frases do jogo**: o fogo corre pelo sulco em degraus, da brasa para o ouro, com a ponta branco-dourada tremulando,
  e a palavra fica dourada. Uma **brasa** pula de opção em opção para o começo do sulco (`moveEmber` em `Menus.tsx`). É a gramática do mundo
  usada na interface: o menu é escrita que a Casa acende.
- **Teclas de pedra** (botões): pedra pequena levantada, o lado de baixo mais grosso, o meio polido de tanto apertar; a escolhida acende o sulco;
  a que apaga acende em brasa vermelha; a lisa ("Apagar") não tem sulco. Apertar afunda 1 pixel. **Nada muda de tamanho ao ganhar foco** (o
  defeito do toque acabou). No toque, todo alvo tem pelo menos 44 px.
- **O título** de cada tábua: o nome em ouro velho e embaixo o **fio do caderno talhado na pedra** (o rabicho de pena nas pontas) com uma
  brasa numa tigelinha no meio (o losango do caderno não: na pedra ele seria a palavra VER).
- **Os espaços de jogo são folhas do caderno** (papel é o jogador): o papel do §150 (fibras, mofo, beirada amarelada e desfiada, às vezes a
  orelha dobrada), a miniatura **colada com dois pedaços de fita**, o nome do espaço à tinta (o último usado em **vermelho**, a rubrica), o
  espaço vazio com o lugar da miniatura riscado a lápis; as teclas ficam embaixo da folha, na pedra. As folhas entram uma depois da outra, com o
  som de página (`uiflip`, a gravação do caderno; nenhum som novo).
- **Configurações**: as abas são teclas com o ícone (a escolhida acesa e afundada); as opções numa **laje cavada** (rebaixo pintado); a escolha
  marcada é a tecla que sobe no sulco, com o sulco aceso; a linha em que se está ganha a brasa antes do nome. O **ajuste** é um sulco com o fogo
  correndo até um **peso de pedra** (o dos pratos do capítulo 2), que agora também se **arrasta** com o dedo ou o mouse (antes só as setas).
- **No celular deitado** a tábua grande dá a altura toda para a lista: o Voltar sobe para o canto de cima à esquerda, o título das
  Configurações sai (as abas fazem o papel dele) e as abas de fora mostram só o ícone (o nome fica na escolhida; o nome continua no
  `aria-label`). Antes cabiam 2 linhas das opções; agora 4. As três folhas dos espaços cabem inteiras.
- **Movimento**: as tábuas **assentam** em degraus (descem 6 pixels, passam 1 e voltam), as folhas sobem uma após a outra, a brasa pisca em
  dois quadros; tudo CSS, só enquanto o menu está aberto.
O teste de desempenho (`?bench=1`, `Bench.tsx`) usa as mesmas classes sem o kit e continua com a moldura de 9 pedaços de antes.
*Regra que vale para o kit (INTERFACE.md §6):* nada de pontos em grade nem retas ligando pontos (seriam glifos/números): por isso **não**
usei os pontos do dado nem a grade 3 × 3 nos cantos, como a ideia inicial sugeria; o enfeite dos cantos é o rabicho de pena do caderno.
Capturas: `docs/videos/ui_depois_*.png` (uma para cada `ui_antes_*.png`); vídeo de 18 s (PC com teclado e mouse, celular com toque, a pausa
dentro do jogo): `docs/videos/ui_kit.mp4`. Retrato no celular continua sendo o aviso de girar (o jogo é deitado).
*As duas sobras (05/12, aprovado o kit):* **o botão da pausa do HUD no celular** (e o do caderno ao lado) viraram teclas de pedra do kit,
quadradas, com o ícone (`useHudKey` em `Menus.tsx`); nunca menos de 44 px, também no celular baixo (antes caíam para 36 px); aparecem e somem
exatamente como antes (as mesmas condições; o §152 não mudou) e ficam longe dos botões do dado, embaixo. **O fim da demonstração** saiu dos botões
de borda azul e virou uma tábua do kit (`DemoEnd`): o título com o fio talhado, a frase das gemas e as duas teclas (Créditos, Voltar à tela
inicial), os mesmos textos nos três idiomas e o mesmo efeito; por cima do cartão de capítulo, a tábua fica mais baixa para não encostar nos
glifos dele. Setas e Esc navegam, e com os créditos abertos as teclas são deles. Capturas: `docs/videos/ui_antes_hudpausa_cel.png` e
`ui_depois_hudpausa_cel.png`, `ui_antes_demoend_{pc,cel}.png` e `ui_depois_demoend_{pc,cel}.png`.


## 156. A constelação C8 nova: a lona, a capa polida e as placas que travam (opção A do Pedro, 05/12; enigmista)
O Pedro (30/11): «as constelações são o segredo mais fundo do jogo», cada uma com ideia própria e **difícil de achar** (achar que existe já é
parte do puzzle). A C8 antiga (§138: pedras em cordas sobre a lousa à vista, a pista em giz no parapeito) era a s13 sem a roda (§142.3). O
enigmista levou duas ideias em 05/12; o Pedro escolheu a **A**, a que estava pela metade no patch de `docs/pausado/`. Ela voltou portada à mão para
o motor de hoje, e a antiga saiu do jogo.

**A regra** (`src/scene/c8.ts`, `makeC8`; a geometria em `C8_GEO`; a pista em `polishedClue`, `rooms/c2mirante.ts`; a solução no `PUZZLES.md`,
Sala 36):
- **Escondida.** No pátio do Mirante não há máquina: uma **lona velha** (7,1 × 5,7 m) cobre a lousa de placas 3×3 e as rachaduras frias. Do
  parapeito, nove quadrados se desenham no pano (ele assenta nas molduras; a poeira junta nos vales, para ler de cima e não só com luz rasante); as
  traves de içar estão vazias, com tocos de corda queimada. **O Fogo queima a lona** (o pano do cap. 1): o dado de Fogo que cai nela a acende, e a
  queima corre em roda a partir do toque (0,85 m/s, de 6 a 11 s; o relógio dela para nas cenas, `ctx.paused`). Coberta, nada responde (a lona fica
  9,5 cm acima do chão, por cima do alto das placas). As rachaduras ficam escondidas até a queima passar por cima delas (`Riser.cracks`, novo: o
  decalque, puxado para a frente, aparecia através do pano).
- **As placas TRAVAM** (uma lingueta): o dado de Peso pousado afunda a placa; recolhido, ela fica embaixo (o ferro morde: o som `bridgeLock`).
  Pousado de novo numa travada, ela solta e, recolhida, sobe. Não há pedra nem corda: o dado é a **pena**, escreve todos os pontos um de cada vez,
  e o último pode ser o próprio dado parado.
- **O giz** no chão, de placa a placa, é a linha (a regra da s13, o mesmo código: `C8_GAPS`, `unitGaps`).
- **A pista:** na capa do parapeito, no eixo da lousa, onde quem assistia apoiava as mãos, a pedra está **polida**; o **giz esfregado** nela mostra,
  escuro no meio do giz, o risco que alguém fez com a unha e as mãos gastaram: duas barras e um ponto (CONTAR), as barras apontando para a lousa.
  Num canto, um nada de giz velho de quem esfregou antes mostra a ponta de uma barra (3 de 31 casinhas do sulco): diz que há risco, não qual.
- A Casa lê o tempo todo, com a lona queimada, como quem assistia via (a fileira 0-1-2 é a de lá): certo, o braseiro sobe; aceso, abre o nicho com a
  gema. Errado, nada (área livre, sem escuro).

**A gema: a nova dá a `c8`, no lugar da antiga.** O capítulo 2 tem 3 gemas (`HISTORIA.md` F0/F2: `c7`, `c8`, `esc`), e nenhuma outra sala pronta
pode recebê-la; a C8 nova é exatamente o segredo fundo que a regra do Pedro pede. O id, a sala e o nicho são os mesmos: **quem já pegou a gema da
versão antiga continua com ela** (o caderno guarda pelo id; `makeGemNiche` abre vazio para quem já a tem). `story/gems.ts` só ganhou a descrição
nova.

**O que mudou do patch para o motor de hoje (§145 a §155):**
- a lona sai da mira pelo `raycast` dela, não tirando-a de `kit.surfaces`: o motor guarda uma CÓPIA das superfícies das salas ativas
  (`nearSurfaces`, `engine/world.ts`), e a lona queimada continuava pegando o giz e o fantasma do posicionar até o jogador sair da sala (o giz caía
  no pano invisível, a 3 a 9 cm do chão, e a Casa não lia a linha);
- o som da trava era `piece` («um passo certo do puzzle», com a nota de harpa): toda placa trava, certa ou não, e o som mentia; agora é o ferro;
- as rachaduras escondidas embaixo da lona (acima) e a poeira nos vales do pano;
- o polido um pouco abaixo do branco (com o Fogo na mão, a luz da câmera o deixava dourado de chapa, a cor da escrita acesa, §138);
- a lona fica como pano no chão desenhado pelo módulo (malha que assenta nas molduras, a queima pintada na textura), **sem** o `HangCloth` do §151 nem
  o `makeCloth`: os dois são panos pendurados numa vara; um pano pesado deitado no chão não balança. O HUD quieto (§152), a névoa, o caderno, o kit da
  interface e os relatórios não pedem nada aqui (não há cena; o erro de qualquer `update` já vai para os relatórios).

**A prova** (`tools/verify_c2_constelacoes.mjs`, parte C8, no `npm run verificar`): o risco embaixo do polido, lido do desenho da sala com o pincel
do jogo copiado à letra (`chalkDot`/`chalkAlong`), é CONTAR, e com esses pontos e linhas só existe CONTAR; as outras 3 posições do desenho não são
palavra; esfregando em passadas o sulco aparece inteiro (com 5 passadas, 68%); com a lingueta um dado só faz os 512 desenhos de pontos, e CONTAR
custa 9 ações; o hábito da s5 e da s13 (o dado é o último ponto) faz um ponto só; encher as barras, só pontos, só giz, as nove placas, o giz em
todos os vãos, a conta lida como número: nada; o giz tremido lê certo em 1500 de 1500 e nunca acende vão vizinho; o alcance (a lona se acende de
cima, as placas se posicionam do lado, as linhas se riscam de um lugar).

**O custo de não pensar:** pousando e recolhendo ao acaso, com a lona queimada e o giz certo de graça, ~800 pousos (~1 h); sem a pista, testando uma
por uma as 21 palavras sem moldura já vistas, ~8 min adivinhando o lado do parapeito e ~22 min sem saber o lado (e só para quem já entendeu a lona, a
trava, que é uma palavra e que o giz é a linha); com a pista lida do lado errado, ~2,5 min; quem leu, 1 tentativa (~1 min). **Ressalva honesta:**
os 8 min de quem testa palavra por palavra são o atalho mais curto; não é sorte (pede todo o resto entendido), e a pista é o que dá a palavra.

**A régua e a repetição:** respiro (segredo de camada 2: a frotagem é da s10, o giz como linha da s13), mais pesado que a C7. A grade 3×3 volta (s5,
s13), mas pede o que nenhuma lousa pedia: **achar** a lousa (embaixo do pano), a placa que **trava** (o dado como pena, não como último ponto), a pista
que só a **frotagem** mostra num lugar que não é tábua, e o **lado** de quem assistia (não há modelo na parede). Não mexe no respiro: nada trava,
nada escurece, a lona fica a 1,7 m do pé da escada e longe do caminho (galeria, passarela, terraço).

**Testes (05/12):** `tsc`, `verify_c2_constelacoes`, `verify_c2_vocabulario` (o CONTAR da pista como desenho a copiar na s11), `verify_i18n` e o
`npm run verificar -- --tudo`. No navegador (servidor próprio, `?cap2=1`; PC 1280 × 720 e celular deitado 844 × 390 com toque), sem erro de página,
com ações de verdade: o giz esfregado no polido com o pincel do motor (o risco aparece, 3 → 31 casinhas do sulco), a lona acesa com um arremesso de
Fogo do parapeito e queimada até o fim, o dado de Peso posicionado e recolhido nas placas 0, 1, 5 e 6 (e a 3 travada por engano e solta de novo), as
linhas 0-6 e 1-7 riscadas com o pincel, o dado parado na 7, a Casa lendo, o braseiro aceso com o dado de Fogo posicionado, o nicho, «Pegar a gema»,
a gema `c8` no caderno.

**Para os outros:**
- **[cenógrafo]** a arte da lona (o funcional legível: pano cor de poeira com remendos, o relevo das molduras e a poeira nos vales; a queima pintada
  com brasa e carvão, dez chamas na frente e uma luz), da capa polida (hoje uma laje fina mais clara; o giz velho num canto) e da lousa embaixo (as
  placas são as do motor; a lingueta não se vê: um ferrolho ou uma ranhura na borda da placa ajudaria a ler a trava). Os nove tocos de corda são
  malhas soltas (podem entrar no lote). Conferir de novo, com o Fogo na mão, que o polido não lê como escrita acesa.
- **[sonoplasta]** a trava usa o `bridgeLock` (o ferro que morde); a queima da lona usa só o `ignite`. Um estalo de lingueta próprio e o crepitar
  do pano queimando seriam bem-vindos.
- **[narrador]** nenhum texto novo: a legenda da Casa ao ler («O chão se abriu» · «O peso e o giz escreveram alguma coisa.», §137) continua certa.
  Nada da história (força 0).

### 156.1 A arte da C8 (cenógrafo, 05/12)
**A intenção.** O pátio do Mirante é um respiro: a lona tem de ser **entulho**, um pano velho largado no chão de um pátio de içar, e não uma peça.
Achar a lousa é parte do segredo. O polido do parapeito é um lugar mais liso, não um sinal. Nada do puzzle mudou (placas, áreas, lingueta, a laje
polida que o giz lê, o desenho do sulco, o braseiro, a caixa da lona, o `C8_GEO`): só desenho.

**A lona** (`c8.ts`, `tarpImage` e a malha):
- o pano envelheceu: a umidade subiu pela bainha em línguas, duas manchas de goteira com o anel escuro, um remendo costurado, mofo em pintas na
  borda; **rugas** baixas e tortas (até ~1,5 cm) e **um canto dobrado para trás** (o de cá, do lado da escada, com o avesso mais escuro);
- os nove relevos das molduras ficam **para quem olha com atenção**, não um tabuleiro de longe: a poeira nos vales caiu de 22% para 8% e em manchas;
  entre as placas o pano faz ponte (cede um terço do vão) e a luz desenha o relevo pela metade (as normais com metade da inclinação);
- **o que desenhava o tabuleiro no celular e não era a lona:** as nove **sombras de contato** das placas (na malha de todas as sombras da sala, o
  deslocamento de profundidade delas passava por cima do pano na imagem pequena) e o miolo das lajes furando o pano a 7 m. Agora as sombras de
  contato das placas são uma malha à parte (`makePlate` ganhou `contact: false`; a C8 faz as dela e as mostra com a lona queimada) e as **lajes**
  e as **linguetas** só aparecem quando a queima passa por elas (`Plate.slab`, novo no retorno do `makePlate`). O pano à vista fica 2,5 cm acima da
  caixa do dado (a caixa não mudou);
- dois **cacos de pedra lavrada** prendem os cantos do sul (quem largou o pano o prendeu): é o que diz "pano de cobrir entulho". Com colisão
  (`boxes` e `rects` com o alto, §124), longe das placas e do pé da escada.

**A lingueta à vista** (`c8.ts`, uma `InstancedMesh` de 36 peças, um desenho): em cada placa, nas bordas de lá e de cá da moldura, uma chapa de
ferro escura embutida (o ferrolho, sempre à vista com a lona queimada) e, embaixo, a lingueta de ferro gasto e claro. Travada a placa, a lingueta
salta 9 cm por cima da laje afundada, num estalo (junto com o `bridgeLock`); solta, recolhe. De perto, no pátio, lê-se "a placa ficou presa".

**A capa polida** (`rooms/c2mirante.ts`, `polishedClue`, só a parte de baixo do desenho do sulco, que o verificador lê): a chapa clara virou um
**véu meio transparente** de cor de pedra, sem grão, em duas palmas e o meio, com a borda desfeita, que só tira o grão e o escuro da capa onde as
mãos gastaram. Ele não escreve a profundidade (o contorno do jogo não desenha a borda dele) e pega a luz da sala como a capa. **Com o Fogo na mão**
(conferido de perto no PC e no celular): a capa e o polido pegam o mesmo laranja; nada lê dourado nem como escrita acesa. O giz velho do canto ficou
igual (é a pista justa: há risco, não qual).

**O lote:** os nove tocos de corda numa malha e os nove olhais em outra, sem sombra (de cima, cada olhal virava um losango escuro na lona, nove em
grade, no celular).

**Medido** (vistas fixas, `__mdd.perf()`, chamadas de desenho / triângulos, antes → depois): parapeito 343/46,2k → 318/46,2k; pátio 405/54,5k →
380/54,5k; lousa de lá 189/36,2k → 164/36,2k; entrada 144 → 144; parapeito com a lona queimada 344 → 348 (as 36 linguetas e a malha das sombras). Sem
luz nova, sem textura nova grande (a do polido é 24 × 45). `verify_desempenho` na s11 (Pixel 7 emulado, CPU 4x, `?cap2=1`): chamadas 527–634 →
556–637, triângulos 166–174k → 163–174k, 16 luzes e 1 sombra iguais; o trabalho do quadro neste servidor oscila de 112 a 154 ms de p95 nas duas
versões (já estourava o orçamento antes, por igual: é o SwiftShader nesta máquina, não a sala).

**Testes:** `npm run verificar -- --tudo` (tudo certo, com `verify_c2_constelacoes`, `verify_colisao` e `verify_gema`); resolvida no navegador com
ações de verdade, PC 1280 × 720 e celular 844 × 390 com toque, sem erro de página: o giz esfregado no polido (3 → 31 casinhas do sulco), a lona acesa
com um arremesso de Fogo do parapeito, as placas 0, 1, 5 e 6 pousadas e recolhidas (e a 3 travada e solta), as linhas 0-6 e 1-7 riscadas, o dado na
7, o braseiro subindo, aceso, o nicho e a gema. Fotos em `docs/videos/c2c8_*.png` (a lona do parapeito, o polido de perto com o Fogo na mão, o polido
esfregado, a lona queimando, a lousa com placas travadas, o braseiro subindo, aceso) e o vídeo `docs/videos/c2c8.mp4` (14 s).

**Para depois (proposta, não feita):** o pátio podia ganhar mais um entulho de pátio de içar (um contrapeso rachado encostado no arrimo, um
rolo de corda podre) para a lona ser uma coisa entre outras; ficou de fora para não encher o respiro sem pedir.

## 157. A sala 17 do capítulo 2: O Ensaio, supor e conferir (`?cap2=1`; enigmista)

**A sala** (`src/scene/rooms/c2ensaio.ts`; a máquina é a da s15, `pesoCestos.ts`, sem nada novo no motor; a ficha s17 em `docs/cap2/puzzles.md`, com
a nota «No jogo»; nível 9; `tools/verify_c2_cestos.mjs`; a solução no `PUZZLES.md`, Sala 42). Entra depois da s16 na lista do capítulo 2
(`engine/constants.ts`, atrás de `?cap2=1`); o fim da demonstração passou para a porta desta sala.

### 157.1 A ficha conferida de novo contra o jogo de hoje
A ficha da 2ª rodada (§142.2) foi feita no mesmo dia da 3ª rodada da s15, e a s15 mudou depois só na arte, no texto e na legenda (§142.6). Conferida
de novo, ela **fica como estava**: no CRIME «CRIME IGUAL DOIS GRANDE»; confirmadas «UM E DOIS IGUAL UM» e «TRÊS E QUATRO IGUAL UM»; boatos «UM E
TRÊS IGUAL TRÊS PEQUENO», «TRÊS IGUAL PEQUENO», «DOIS E TRÊS IGUAL PEQUENO»; a lei «UM BOATO IGUAL VERDADE CONFIRMADO». Dentro: UM 3, DOIS vazio,
TRÊS vazio, QUATRO 3; o CRIME 4. **Queimar UM e QUATRO e o dado no prato do CRIME: 6 = 4 + 2.**
- **O que o jogador precisa entender de novo** (a escada dos cestos, §142.2): supor e conferir. As confirmadas sozinhas deixam várias contas; com o
  DOIS vazio, dois boatos dizem a mesma coisa e a lei (um só) derruba os dois; o par certo pesa mais que o crime, e o dado vai no CRIME. O jeito da
  s15 (o vazio como 2ª ignição, o dado na PENA) não nivela com nenhum dos dois vazios. Nada da s18 aqui (nenhum cesto do lado do CRIME, nenhuma lisa
  no puzzle).
- **O verificador agora lê a sala** (o bloco `SALA` de `c2ensaio.ts`, como já lia o da s15) e ganhou: os atalhos de quem lê pela metade (só as
  confirmadas, ou tudo menos a lei, e pesa com o lado: ~3,1 julgamentos; os boatos e a lei fazem falta na prática); o que a sala talha (a lei com o
  número antes de BOATO, as confirmadas numa coluna e os boatos na outra, os cestos fora da ordem e nenhum no lugar em que estava na s15); a
  geometria das duas salas numa função só (o arremesso de Fogo de verdade nas quatro cordas, posicionar nos dois pratos, o que se lê de onde); a
  grade e o lugar dela na planta; e o segredo da p27.
- **O custo de não pensar:** ao acaso ~6,5 tentativas de ~21 s; pesando às cegas com o lado ~5,2 (a s15 dá 5,6, a s18 9,2). As 12 combinações são as
  da s15: o degrau da s17 é o raciocínio, não o tamanho. Quem lê: 1.
- **Uma armadilha que converte (aceita):** «TRÊS PEQUENO» lido como «o cesto TRÊS e mais um» (o hábito da s12), com a lei usada certo, leva a «UM e
  QUATRO com o dado na PENA»: a PENA desce (8 contra 4) e o erro mostra que o par pesa mais do que se achava; o dado no CRIME, na 2ª tentativa,
  resolve. A ideia da sala já foi feita certo; o erro ensinou o resto pelo lado.
- **Régua:** 9, com a s16 e abaixo da s18 (10). Três camadas como a s15 (a substituição, o vazio, a porta que conta) trocadas por outras três (a lei
  sobre boatos que dizem o mesmo, a exclusão do TRÊS pelo boato derrubado, o dado no outro prato).

### 157.2 A sala no jogo
- **A planta** (`planta_cap2.py`, `ENSAIO`): a caixa da estimativa, 12 × 22 m, girada para o norte com a origem em (49, -1). Entra-se numa galeria a
  -8 (o corredor plano da porta da s16) e desce-se 4 m pela escada da parede da esquerda até o chão (-12); o teto subiu de -7,5 para -4,5 (nada em
  cima até a Lacuna). A **porta** sai pela parede da direita (a leste, a do salão de pesos), no chão: **a -12, e não a -16** como a estimativa dizia;
  a s18 entra no salão a -12 e desce os 4 m dentro dele, como as salas da espiral fazem desde a s12 (a aba do mapa não muda; o caminho especial do
  salão passou para -12). `--checar`: nada se cruza; as imagens da planta foram refeitas.
- **A balança** no meio (x 0,4; z -11), os rótulos CRIME e PENA, os quatro cestos (TRÊS, UM, QUATRO, DOIS). **A moldura** na parede da esquerda,
  depois da escada: a lei em cima, as duas confirmadas na coluna da esquerda e os três boatos na da direita, com um filete entre as colunas.
- **A tábua da porta** («PENA IGUAL CRIME CONFIRMADO», «ACENDER DOIS» e os dois soquetes) fica **no fundo, alta (3,2 e 3,85 m), por cima do eixo**.
  Na parede da direita, ao lado da porta, ela ficava a 56° de quem põe o dado no prato do CRIME (que é a resposta), fora da tela do PC: o piscar
  dos soquetes, que é a Casa dizendo «ACENDER DOIS» sem punir, sumia. No fundo, ela fica a 12° e 10° do olhar de quem põe o dado em cada prato, por
  cima dos cestos e por baixo da trave, e nenhum pilar a tapa (o verificador mede os três). Lê-se de perto, como a da s15 (de 4 m); do lugar de
  leitura, no PC. Os soquetes acesos ou piscando acendem a pedra em volta (de longe, o ponto vira brilho).
- **O desvio e a grade:** no canto do fundo à direita, atrás de um muro de 3,6 m, um desvio com a **grade** em arco na parede da direita (de frente
  para o salão de pesos, 3 m adiante). A sala declara a vista ao motor (`views: A Balança Grande`, §136.1): quando a s18 existir, ela se desenha pela
  grade. Hoje, atrás das barras, o escuro.
- **Colisão:** a parede da direita na altura da galeria (as paredes da porta só seguram o jogador até 3,5 m), o peitoril da grade e o suporte do
  soquete da p27 ganharam obstáculo; `verify_colisao --sala 42` e `--resolvidas`: zero buracos (a s16 também).

### 157.3 O segredo: a folha p27 (ficha 3.5)
No desvio, antes da grade, na parede do fundo: uma **tábua lisa** (a pedra polida da s10 e da s15: o giz lê) com um **soquete frio** embaixo; ao
lado, o nicho fechado (o desenho do da p21 e da p26), e em cima dele, talhada, a tábua «CONDENADO CRIME ?» da Ala das Pedras. Esfregada, a lisa
mostra «ABRIR PEDRA CONFIRMADO»; **com a frase lida**, o Fogo no soquete (arremesso de perto, ou posicionado: ele é encaixe) acende a frase e a pedra
do nicho corre (a lição da Antecâmara Fria: a moldura mostra a frase, a Casa obedece). **Sem esfregar, a pedra polida não pega** (o som do frio):
o segredo é ler, não atirar fogo em todo soquete. Fica a 8,5 m da corda mais perto, atrás do muro; não trava nada, não segura o dado, sem furo.
A folha: o texto do narrador (`textos.md` §1, força 0), posto em `herpages.ts` como está lá. A tocha do desvio é fraca de propósito: a lisa clara sob
a chama forte puxava para o dourado, que no jogo quer dizer escrita acesa.

### 157.4 Testes
`tsc`; `verify_c2_cestos` (OK, as três salas e a escada); `verify_c2_vocabulario` (a s17 pedia CINCO, da ficha antiga, e não pedia QUATRO:
corrigido; a pergunta q14 saiu da lista, porque não existe); `planta_cap2.py --checar`; `verify_colisao --sala 42` e `--resolvidas`;
`npm run verificar -- --tudo`. No navegador (PC 1280 × 720 e celular 844 × 390 com toque, sem erro de página), com ações de verdade (o Fogo
arremessado com a mira nas cordas, o dado de Peso posicionado no prato, o giz pelo pincel do motor): o erro (UM e QUATRO com o dado na PENA: a PENA
desce, MAIS no avental dela, a legenda, o escuro, tudo volta); uma corda só (o dado no prato não pesa, o soquete pisca); a solução (QUATRO e o dado
no CRIME: o travessão assenta, a porta abre; atravessá-la fecha a demonstração); o segredo inteiro (o Fogo sem esfregar: frio; esfregada e acesa:
a pedra corre; a folha). Capturas em `docs/videos/c2s17_*.png` (a galeria, a balança, o erro, o «pede», a moldura, a tábua da porta, o desvio, o
nicho; e três do celular).

**Para os outros:**
- **[narrador]** o nome («O Ensaio»; en «The Rehearsal», es «El Ensayo»), o subtítulo («Quatro cestos fechados.», placeholder), o título dos autos
  (a ficha sugeria DE NOVO, que é palavra de final: `HISTORIA.md`; fica sem até ele decidir); conferir a p27 no lugar dela. A legenda do erro é a
  de sempre. Nenhuma frase nova em glifos: as da ficha e, no segredo, «ABRIR PEDRA CONFIRMADO» e «CONDENADO CRIME ?» (a da Ala das Pedras).
- **[cenógrafo]** a arte (o que está aqui é o funcional legível, sobre o desenho da s15): uma causa para a luz da tábua do fundo (um lampião, como na
  s15), a moldura de duas colunas, o desvio e a grade (o escuro atrás das barras, até a s18), a lisa no desvio.
- **[s18]** a parede oeste do salão precisa de um vão em frente à grade (plano 55; -19,3, a -11) para a vista; a entrada da s18 fica a -12, na
  parede oeste, em z -12 do plano (a porta da s17), e desce 4 m até o fundo.


### 157.5 O Ensaio: a arte (cenógrafo, 05/12)
(O pedido chamou esta seção de §157.1, mas o número já era do enigmista; ela fica no fim do §157, como a arte da s15 ficou no §142.6.)

**A intenção.** A s17 é a ANTESSALA do salão de pesos: aqui a Casa ensaiava a pesagem numa balança menor antes de descer à Balança Grande. Quem
vinha a julgamento descia a escada, lia a parede, pesava e esperava no banco do fundo; num desvio atrás de um muro, os pesadores olhavam o salão
pela grade. Para não ser a s15 repetida (a sala de ler, quente, com quatro lampiões e a borda do Escrivão), a s17 é uma NAVE: comprida, alta (entra-se
4 m acima do chão), mais fria e mais molhada, com a luz só no que se lê e o resto, pedra no escuro. O marco é o **lampião da roldana** em cima da
tábua da porta, no fundo. **Nada do puzzle mudou:** o bloco `SALA` inteiro, as frases, os pesos, a balança, os cestos, a trave, a moldura, a tábua da
porta e os soquetes (lugar, altura, tamanho), as áreas de acerto, o desvio, a grade, a lisa, o soquete e o nicho da p27 (lugar e regra) e a colisão
do caminho; `verify_c2_cestos` passa igual (o ângulo da tábua, a linha do olho por cima dos cestos e por baixo da trave, os pilares).

- **A causa da luz da tábua da porta: o lampião da roldana.** Um lampião 1,4 vez o da s15 pende de uma roldana no teto, 1,15 m à frente da parede
  do fundo, com a chama a 5,6 m (2 m acima da frase, acima dela). A corrente sobe, passa pela roldana, corre rente ao teto até a parede da esquerda,
  desce por outra roldana e se amarra num **cunho** de ferro a 1,35 m; a sobra pende em barriga e se enrola no chão (quem acendia, baixava-o: o peso
  à vista, o capítulo do Peso). Fica acima de toda linha do olho até a tábua (da galeria, a linha passa a 3,9 m ali; o lampião começa a 5,4) e longe
  dos arremessos (as cordas ficam a 7,6 m). O ponto de luz sai por baixo do chapéu (4,3 m, 1,8 m à frente da parede): a mancha clara cai na tábua,
  não no teto. Balança dois dedos. A corrente é uma versão leve da `chainGeometry` (`lightChain`: elos de 36 triângulos em vez de 64; a 6 m de
  altura o elo é um tracejado de dois pixels) e não faz sombra.
- **A causa da luz da lei: uma lanterna num nicho** de pedra lavrada na parede da esquerda, em cima da moldura (a chama a 1,9 m da lei, acima dela;
  luz pálida 0xffe2c4, a mesma da s15: o marfim das confirmadas continua marfim). Da galeria e do fundo, o nicho aceso é a primeira coisa que se vê
  daquele lado. O nicho é feito no lote da sala (o `kit.niche` faz seis malhas soltas). A moldura de duas colunas, a lei e as frases não mudaram.
- **A tocha que estava no fundo saiu** (x -2,6): ficava ABAIXO da tábua da porta e a 2,3 m dela, e a chama laranja ao lado dos soquetes que piscam
  laranja competia com o «ACENDER DOIS». A luz do fundo é a do lampião; o canto do fundo à esquerda fica com a tocha da parede da esquerda.
- **Arquitetura (verga):** duas vigas de pedra a mais, como a da balança (a -4,6 e a -17,4, esta com a rachadura e o estribo), em mísulas; barrotes
  de uma viga à outra (correm em z, a cada 1,55 m) dão o ritmo do teto; nada pende em cima do puzzle. A tábua da porta assenta em **duas mísulas**
  (lê como uma placa alta presa na parede, não como uma porta falsa: a porta é na parede da direita).
- **O desvio e a grade:** um **cunhal** de pedra lavrada na ponta do muro (lê como passagem construída). Atrás das barras, um **vão de pedra** de
  2,6 m na parede grossa (as paredes, o teto, o chão), que vai para o escuro: um pano preto no fim (`fundo`), em vez do chapado de antes. **Quando a
  s18 existir, o pano sai** e o vão acaba na boca do salão (a vista declarada em `views`); o vão e o pano são `noPlan` (não entram na caixa da sala nem
  no mapa). Uma **teia** pequena no canto de cima da grade balança no ar frio do salão (a única coisa que se mexe ali: «tem um lugar grande lá»). A
  **tocha do desvio** foi da face de dentro do muro (de frente para a lisa) para a parede da DIREITA, junto do muro: acende a grade de lado e chega
  rasante na lisa; por cima do muro, o brilho dela no teto chama o curioso. A linha da umidade é mais alta no desvio (o ar do salão entra pela grade).
- **A anomalia à vista, sem gritar:** a lisa é a MESMA pedra polida da s15 (o giz lê; o jogador já a conhece), num tom mais frio (`lisaFria`, um clone
  de `lisaMat` com a cor 0xb8bfb4; a da s15 não muda): com a única luz do desvio sendo uma tocha, a pedra clara caía no dourado da paleta, que é a cor
  da escrita ACESA. Agora ela lê como pedra clara e lisa entre a cantaria: da frente da balança, olhando para o fundo à direita, ela aparece pela boca
  do desvio, pequena (`c2s17_arte_boca.png`). Um caminho gasto, fraco, vira para o desvio (pouca gente ia lá).
- **A água tem causa:** um **dreno** na frente da galeria, à direita (a boca de pedra, o escorrido, a mancha de umidade, o chão encharcado e a gota,
  `ambience.drips`): a água vem do corredor de cima. A gota do canto do fundo, sem causa, saiu; ficou um escorrido velho de uma junta do teto ali.
- **Quem passou:** o **banco de pedra** do fundo, à esquerda (onde se esperava), com uma contagem riscada em cima; a vela embaixo da galeria (a de
  antes). O caminho gasto vai do pé da escada à moldura, ao lugar de leitura, à frente dos pratos e à porta, com um ramo até a tábua do fundo.
- **Desempenho.** As faixas de desgaste e as manchas de fuligem viram um desenho cada (eram 17); a corrente do lampião, o vão da grade e os
  barrotes não fazem sombra (ou vão no lote). Medido na mesma passada, antes e depois (`verify_desempenho --salas 41-42 --query '&cap2=1'`, Pixel 7
  emulado, CPU 4×, SwiftShader; a s16, que não mudou, é a régua): trabalho do quadro p50 40,6 → 38,0 ms (a s16: 49,7 → 56,8), p95 92,5 → 100,7 (a
  s16: 119,7 → 153,7), pior 146 → 161 (a s16: 184 → 228); luzes 16, sombra 1, placa 106 + 7 → 104 + 7 MB. Os números de trabalho oscilam mais entre
  as passadas do que entre as versões (a s16 subiu 14 % sem mudar). A coluna de chamadas do verificador (o máximo numa volta) foi de 304 para 490,
  mas a mesma conta vista a vista mostra que não é isso: no celular, das mesmas seis posições, **+5 a +9 chamadas e +5 a +6 mil triângulos** (a
  galeria 260 → 269; a balança 147 → 154; o desvio 58 → 67; a volta para a galeria 442 → 449), e na sala inteira 250 → 261 malhas, as que fazem sombra
  125 → 125 (os triângulos que fazem sombra 30,6 → 31,4 mil). O máximo da volta depende de onde a câmera para quando a s16 se desenha pela porta.
- **Testes (05/12):** `tsc`; `verify_c2_cestos` (sem mudança); `verify_i18n`; `npm run verificar -- --tudo` (com a colisão de todas as salas). No
  navegador, PC 1280 × 720 e celular 844 × 390 com toque, sem erro de página, com ações de verdade: o erro (UM e QUATRO com o dado na PENA: a PENA
  desce, o escuro, tudo volta), uma corda só (o soquete que falta pisca), a solução (QUATRO e o dado no CRIME: assenta, a porta abre, atravessá-la
  fecha a demonstração) e a p27 inteira (o Fogo sem esfregar: frio; esfregada e acesa: a pedra corre; a folha). Fotos: `docs/videos/c2s17_arte_entrada.png`,
  `_balanca.png` (de onde se põe o dado no CRIME), `_desvio.png`, `_boca.png` (a lisa vista da sala), `_fundo.png` (o lampião e a tábua), `_moldura.png`,
  `_volta.png`, `_erro.png` (a balança mostra o lado) e três do celular (`_entrada_celular`, `_balanca_celular`, `_desvio_celular`); o vídeo da solução:
  `docs/videos/c2s17.mp4`.
- **Ressalvas:** no celular, da galeria, a lanterna do nicho é um ponto (a 13 m, a chama tem menos de um pixel): lê-se o claro das frases, não a
  lanterna. A luz do lampião pode perder a vez no conjunto de luzes do motor quando se está longe (a 21 m, na galeria), como a luz sem causa de antes.
- **Para os outros:** **[s18]** quando a s18 existir, tirar o pano `fundo` do vão da grade e conferir que o vão de 2,6 m acaba na boca da parede oeste
  do salão. **[narrador]** se quiser, a contagem em cima do banco do fundo pode ser de alguém nomeado no diário (hoje é só a contagem de cinco, sem
  nome).

### 157.6 O Ensaio: os textos (narrador, 05/12)
Só texto; nenhuma frase em glifo, peso, posição, arte ou som mudou. O detalhe e o porquê em `docs/cap2/textos.md` §3, «O Ensaio».
- **O nome fica «O Ensaio»** / «The Rehearsal» / «El Ensayo» (`roomnames.ts`; a chave não muda). O apelido dela, por comparação, como no Fio Pesado:
  viu a Balança Grande do Mirante e a vê de novo pela grade; esta é a mesma máquina, antes da de verdade. Casa com a antessala da arte (§157.5).
- **A legenda: «Ar frio, lá do fundo.»** / «Cold air, from further in.» / «Aire frío, desde el fondo.» (era o placeholder «Quatro cestos fechados.»,
  que descrevia a tela). O que se sente da galeria; a arte já dá a causa (a nave fria, o ar do salão pela grade, a teia que balança). Puxa o olho
  para o fundo (a tábua da porta, o desvio) sem dizer nada da conta. Força 0.
- **O título dos autos: ANTES** (`autos.ts`; bate; lê desde o cap. 1). DE NOVO ficou de fora: é palavra de final e foi a palavra dela na parede lisa
  (`HISTORIA.md` B6), e o Escrivão escrevendo a palavra dela seria força 2, proibida nos caps. 1 a 3 (E2). Sem título também não: toda sala de puzzle
  tem o seu. Não ajuda no puzzle (sem número; as duas cordas não têm ordem). Entra no friso da cena do giz sozinho (`friso.ts` lê `ROOM_AUTOS`), além
  do Escrivão, no escuro. `docs/cap2/puzzles.md`, a tabela dos títulos, atualizada.
- **O erro fica o de sempre** («A Casa não aceitou · A balança pendeu.»). **Sem pensamento e sem fala do dado**, como a s16.
- **A p27 conferida no lugar: fica como está** (7 / 8 / 7 linhas). É o passo seguinte da p24 (agora ela sabe que os pratos se igualam; falta o
  crime), e a pedra que pergunta é a tábua «CONDENADO CRIME ?» em cima do nicho, à vista. Força 0.
- **A contagem do banco é dela** (sem texto que diga): a mania de contar, a giz que ela tem desde a p25; nove riscos, um grupo fechado e quatro,
  parando antes do quinto, como as frases dela. **[cenógrafo]** fica velha, sem risco fresco (o fresco é o do Escrivão na Galeria, força 1). Registrado
  em `HISTORIA.md` F2.
- **Testes:** `tsc`; `verify_i18n`; `npm run verificar`.

## 158. A régua nova de dificuldade: justo e muito difícil (pedidos do Pedro, 05/12 e 06/12; enigmista)

**O pedido.** 1ª conversa: os puzzles estão fáceis e óbvios, sempre o mesmo tipo; o jogador tem de pensar O QUE fazer com as mecânicas (The
Witness). 2ª conversa: «a chance de resolver por sorte é ínfima»; a curva não pode recomeçar fácil a cada capítulo; «tem de ser muito difícil, justo
e difícil»; **nenhuma dica de mecânica** («esse negócio de ficar piscando é a pior parte»; a única ajuda é sobre os glifos); e **o erro reseta a
sala** («as coisas voltam pro lugar, o fogo volta, tudo apaga»).

**O documento: `docs/DIFICULDADE.md`** (3ª versão). Só documento e análise: **nenhuma sala nem código do jogo mudou**; o Pedro aprova a lista antes.
- **As leis (seção 1):** L0 justo (a informação ao alcance de quem procura, solução única provada, dedução, a língua ensinada). **L1 a sorte é
  ínfima, com números:** a chance de acertar ao acaso numa tentativa (p1) no máximo 1 em 1000 em toda sala de puzzle e segredo (1 em 100 nas no
  máximo duas introduções de uma face nova); o melhor testador possível que não lê (sem retorno além de «não», cada tentativa custando a montagem
  inteira) gasta pelo menos 5 vezes o tempo de pensar (3 nas introduções; 8 e mais de 3 h no fim de capítulo). **L2 nenhuma dica de mecânica:** o
  julgamento diz só sim ou não (sai o lado da balança, MAIS/MENOS no erro, a contagem dos boatos, o soquete que pisca, a cópia, a citação, «A
  balança pendeu.», «Leve demais»); fica o ensino dos glifos, a resposta física do mundo a uma ação, o estado da máquina à vista, as âncoras de tempo
  e as ajudas de execução (a mira, o fantasma, «Longe demais»; **[DECIDIR]**). **L3 o erro reseta a sala:** o jogador pede o julgamento num gesto
  claro (o dado no prato julgado; a última ignição que a porta conta; acender a frase escrita); montar não é tentar e cair num poço não reseta; se a
  Casa recusa, no escuro (§49) voltam cordas, cestos, pedras, braseiros e óleo, placas, gangorras, frases, o giz ESCRITO e o dado; não voltam o
  caderno, as anotações, o que se achou, as salas resolvidas e **o que o giz LEU** (a lisa esfregada: o reset tira o progresso, não o
  conhecimento); uma mensagem diz que a Casa recusou e a sala voltou, nunca por quê (o texto é do narrador); sai o frio dos braseiros; no motor, um
  contrato só (`estadoInicial()`, `reset()`, `ctx.recusa()`), por sala e não por puzzle.
- **As medidas e as faixas (seções 2 e 3):** I (a ideia), O (a obviedade), M (a interação), Inf (a informação), F (a força bruta pela L1), e T (o
  tempo de pensar, fora da nota: T alto com nota baixa é «trabalhosa, não difícil»). Faixa 2 só para as introduções; **faixa 3 para toda sala de
  puzzle**; faixa 4 no fim do capítulo; abaixo disso a sala não entra.
- **A curva (seção 4):** não recomeça a cada capítulo; uma ou duas introduções por face, nem essas triviais (ensinar pela descoberta e cobrar logo);
  depois, tudo no alto. O capítulo 1 entra na mesma régua.
- **O inventário das ajudas (seção 7):** sala por sala e arquivo por arquivo, nos dois capítulos, tudo o que sai.
- **A auditoria (seção 11):** no capítulo 2 **ficam só a C7, a C8 e a s16** (tiradas as ajudas); **refazer:** s18, s17, s15, s10, s7, s8, s5, s1, s2
  e s9 (que vira passagem); **subir o espaço:** s6, s13, s14, s12 e s3. No capítulo 1 (publicado), por prioridade: as leis L2 e L3 em todas; o
  Tribunal e a Memória; a Lei Pequena, a Sombra, o Fogo que Corre e o Escuro; o Claustro; depois as do começo; a Ponte de Frases fica (1 em 1296),
  sem a citação.
- **A s18 nova (seção 12), faixa 4:** a Balança Grande tem, de um lado, o prato do CRIME e, do outro, a viga da PENA com dois pratos (o Móbile em
  grande): tudo tem de assentar (A = B e A + B = CRIME). A lisa do CRIME diz, esfregada, «CRIME IGUAL QUATRO GRANDE **BOATO**»; quatro cestos em V
  (a perna queimada manda o cesto para o outro prato), um no braço do CRIME (queimado, sai), duas pedras à vista nos braços da viga; a porta diz só o
  estado final; o julgamento no escuro. **Solução:** esfregar a lisa; deduzir UM 3, DOIS 5, TRÊS 2, QUATRO 4, CINCO 2, CRIME 9 (o triângulo de
  boatos e duas paridades); UM para A, DOIS para C, TRÊS e QUATRO para B, queimar o CINCO; o dado em A (7 = 7, 14 = 14). Uma resposta só entre
  **1944**; **p1 = 1 em 1944**; ao acaso ~13,5 h, o testador ideal ~4,8 h, contra ~35 min de pensar (`node tools/verify_c2_balanca_grande.mjs`,
  rascunho, OK). A viga dupla foi a medida que decidiu: com uma soma só, um espaço grande só tem resposta única no extremo, que se chuta.
- **O trabalho (seção 11.2):** o motor comum das leis L2 e L3 primeiro (2 sessões); a s18 (3 + arte 2); depois as refeitas e as que sobem, de meia
  a 3 sessões cada.

## 159. O motor das leis L2 e L3: nenhuma dica de mecânica e a recusa da Casa (pedido do Pedro, 06/12; enigmista)

**O pedido.** O Pedro aprovou a régua nova (§158) como recomendada, e a 1ª etapa: o motor comum das leis L2 e L3, nos dois capítulos; manter as
ajudas de execução (a mira, o fantasma de onde o dado pousa, «Longe demais»). Nenhuma sala foi refeita e nenhuma solução mudou: só saiu a ajuda e
entrou o reset.

**A chave.** `DURO` em `src/scene/plan.ts`: ligada com `?cap2=1` (o capítulo 2 inteiro) ou `?duro=1` (o capítulo 1 sozinho). **Sem a chave, o
capítulo 1 publicado fica exatamente como era** (`tools/verify_recusa.mjs` confere a Lei Pequena errando à moda antiga: apaga no 2º braseiro,
frio, nenhuma recusa). Quando o Pedro aprovar o vídeo, `DURO` vira `true` e os ramos antigos saem.

**O contrato (o motor).**
- `ctx.recusa({ secs?, entrada?, onDark? })` (`types.ts`, `engine/roomctx.ts`): o julgamento falhou. O motor toca o erro e faz o escuro de §49
  (2,5 s, ou o da sala: O Escuro 4 s); no escuro chama `onDark`, depois o **`recomecar()` da sala inteira** (sem ele, o `reset()`), devolve o dado
  para a mão (`resetDie`), leva o jogador ao começo da sala se `entrada` e mostra a mensagem. Uma recusa de cada vez; fora da sala (o jogador saiu
  no meio do erro) a sala recomeça sem escuro.
- `Room.recomecar()`: volta ao começo tudo o que é da tentativa (cordas, cestos, pedras, braseiros e óleo, placas, calhas, lajes, frases, **o giz
  escrito**: as casas da Lacuna e do Móbile, o chão da Lousa de Giz e do Fio Pesado). Não volta: segredos e constelações (o `reset` das peças os
  desfazia: por isso o `recomecar` é separado), gemas e folhas, o pano queimado (é ler) e a lisa esfregada (o reset tira o progresso, não o
  conhecimento). O `reset()` continua sendo o recomeçar do zero (o novo jogo, a tecla R).
- `Room.estado()`: o estado do puzzle num objeto simples. O motor grava o do começo logo depois de montar a sala (`world.ts`, `ESTADO0`) e, no
  desenvolvimento, avisa no console se um recomeçar não voltou a ele (`__mdd.recusa(i)`, `__mdd.estado(i)`, `__mdd.estado0(i)`, `__mdd.recusas()`).
  27 salas o declaram (todas as de puzzle dos dois capítulos e a câmara da Galeria).
- No construtor das salas de Fogo (`rooms/fire.ts`): `recomecar` = `reset(false)` (sem os panos e com `extra.recomecar` no lugar de `extra.reset`);
  `spec.recusaEntrada` para as salas em que recomeçar fecha uma grade atrás do jogador. `punish`, a trava julgada na porta, a placa (`commit`) e as
  salas de ordem chamam a recusa; `cite()` não faz nada; `failLines` sem frio.
- **A mensagem** (`src/story/recusa.ts`, legenda do tipo `'recusa'`, que nenhum aviso esconde, 4,6 s): «A Casa recusou» · «Tudo voltou ao lugar.»,
  nos três idiomas (texto final do narrador, 06/12: ver a última linha desta seção).
- **O frio dos braseiros saiu** (era castigo de tempo; o custo agora é refazer a sala).

**O gesto de julgamento, sala por sala** (montar não é tentar):
- **salas de ordem do Fogo** (Casa Escreve, Pano, Lei Pequena, Claustro, Memória, Tribunal; a câmara da Galeria): a última ignição que a porta conta.
  **A Casa só julga a ordem inteira** (antes, o 1º braseiro fora de ordem apagava tudo: um «não» parcial a cada passo, que a L2 tira; o verificador de
  cada sala já contava as N! ordens inteiras); errada, a chama queima 1,3 s e vem a recusa;
- **a trava de frases sem julgamento na porta** (O Que a Casa Confirma): as frases acendem sem «A Casa aceitou esta»; a Casa julga quando estão acesas
  tantas quanto a trava pede (três);
- a lousa da porta (A Lousa: 6 s parada), a placa (`commit`), a moldura que mostra um número (A Sombra), as três lousas (O Escuro: a recusa usa o
  mesmo escuro de 4 s e a cal continua aparecendo nele), tudo apagado sem acertar (O Fogo que Corre), o fogo parado sem a cruz (Ponte de Madeira) ou
  sem o CINCO (o Fio), o braseirinho do julgamento (A Balança), **a queda depois de a ponte ceder** (Ponte de Frases: a queda é o julgamento; cair
  de uma laje sem a Casa pesar continua sendo só a volta à entrada; a ponte de quem veio antes, na abertura, já cai com a mensagem: ensina a recusa);
- capítulo 2: o dado de Peso parado no prato julgado (s2, s7, s10, s12, s14, s15, s17), o dado na placa livre (s5, s13), o fogo parado (s6, s16).
  Cair num poço (s3, s8, s9) continua sem recusa (erro de pé).

**L2: o que saiu, sala por sala.**
- *Motor:* «Leve demais» (`fire.ts`, `pesoFisica.ts`, `pesoRoda.ts`, `pesoGangorra.ts`, `pesoRoberval.ts`, `pesoMovel.ts`); `cite()`; o frio; a
  opção `hints` não vale com a chave; `pesoMovel.assenta()` novo: a sala julga SEM destravar, e só destrava quando a Casa aceita (a viga errada não
  pende); `pesoCestos`: `pede` sempre falso (os soquetes não piscam), o travessão errado não destrava, sem legenda.
- *Capítulo 1 (com a chave):* a Lousa («Não era isso» e a casa lisa piscando); O Que a Casa Confirma (a legenda por frase certa; o BOATO que pisca na
  lousa FICA, é o ensino da marca, e depois dele vem a recusa); A Balança («Os pesos subiram de volta»); a Ponte de Frases (o apontar dos braseiros
  da Casa, «Alguma frase mentia.» e o dado olhando para eles); A Sombra («A frase mentia»); a Galeria (a ordem inteira); os Banhos Secos (o frio da
  piscina funda: com três acesos a Casa só apaga, como no Vestíbulo); O Poço e O Vestíbulo ficam (introduções).
- *Capítulo 2:* s1 «Leve demais»; s2 a balança que destrava e pende no erro, MAIS/MENOS e as palavras da porta lidas uma a uma; s5 a cópia ao vivo e a
  cópia piscando, «O peso escreveu outra coisa.»; s6 a cópia ao vivo e piscando, «O fogo escreveu outra coisa.»; s7 o lado, «A balança pendeu.», a
  Casa contando os boatos, o UM da lei pulsando; s9 a cartela IGUAL acesa com o dado no cesto; s10 o lado, a conta, o DOIS e a lisa pulsando, as
  legendas; s12 o lado, «A balança pendeu.», os ganchos que estremecem; s13 a cópia ao vivo e piscando, a legenda; s14 as vigas que pendem, «O móbile
  pendeu.», os pequenos que estremecem; s15 e s17 os soquetes piscando, o travessão pendendo, a legenda; s16 a cópia ao vivo e piscando, o soquete
  que pisca pedindo a 2ª ignição, a legenda. A C7, a C8 e a s3 não tinham ajuda (só «Leve demais», que saiu).
- **Ficam:** o ensino dos glifos (a palavra que acende quando o significado acontece: BRASEIRO, IGUAL, PEQUENO, GRANDE...; o TODOS que enche na
  Memória; o TEMPO que pulsa), a resposta física (o cesto cai, o fogo corre, a placa afunda), o estado da máquina (os soquetes das ignições gastas, a
  catraca, a roda IGUAL da s13), as âncoras de tempo, e as ajudas de execução (a mira que clareia a corda, o fantasma, «Longe demais»). A casa lisa
  da Lousa (cap. 1) continua copiando a porta-lousa: é a frase «ACENDER ▢ BRASEIRO» com o número escrito, não uma vista de outra parte da sala.

**Os verificadores.** Os que mediam um «medidor» com o lado que a balança pendia agora medem a L2 (só «não»): `verify_c2_lacuna` (de ~17 para ~32
tentativas), `verify_c2_movel` (de ~12 para ~96), `verify_c2_cestos` (o atalho às cegas só com o «não»; e o motor conferido: `assenta`, `recusa`,
nada pisca); os textos de `verify_c2_pratos`, `verify_c2_balanca_acesa` e `verify_c2_arquivo` dizem o erro da L2. **Novo:
`tools/verify_recusa.mjs`** (pede servidor; entra no `npm run verificar -- --tudo`): a recusa em cada uma das 27 salas (o escuro, a mensagem
visível, o estado do começo, o dado na mão) e o capítulo 1 sem a chave como era.

**Testado no navegador, com ações de verdade** (andar, mirar, posicionar e arremessar o dado, riscar o giz pelo pincel; no celular emulado, pelos
botões POSICIONAR e ARREMESSAR com toque): **A Lei Pequena** com `?duro=1` (UM, DOIS, TRÊS, QUATRO: os quatro acendem calados, o escuro, tudo
apagado, o dado na mão, a mensagem; depois UM, QUATRO, DOIS, TRÊS abre; sem a chave, apaga no DOIS com frio, como antes); **A Balança que Fala**
(UM e DOIS queimados, o dado na PENA: o travessão não se mexe, o escuro, os quatro cestos pendurados de novo e as cordas refeitas; depois TRÊS e
QUATRO resolve); **O Fio Pesado** (o giz 2-6 e o fogo no 2 e no 6: a recusa apaga os braseiros, as calhas voltam e o giz riscado some; depois a
solução inteira, com F e o dado segurando a 3-4 enquanto o fogo desce, abre). Vídeos: `docs/videos/reset_cap1.mp4` e `docs/videos/reset_cap2.mp4`;
foto da mensagem: `docs/videos/reset_mensagem.png`.

**Para decidir (o Pedro).**
1. **A ordem inteira nas salas de ordem do capítulo 1** (com a chave): é a leitura do enigmista da L2 (o «não» no 1º braseiro errado era um oráculo
   passo a passo). Muda o ritmo dessas salas mais do que o resto; o vídeo mostra.
2. **A sala inteira, não o puzzle:** O Que a Casa Confirma, a Lousa, a Lousa de Pedra e Os Quatro Pratos têm etapas que abrem grade; com a recusa a
   grade desce e o jogador volta à entrada para refazer tudo (a régua: «o reset da sala inteira»). Alternativa: o que abriu caminho fica aberto,
   como um painel resolvido no The Witness.
3. **O jogador fica onde está** na recusa (como no The Witness), a não ser nessas salas de grade e na Ponte de Frases. Alternativa: sempre à entrada.
4. **O pensamento «A pedra ficou lá embaixo. Não volta sozinha.»** da s8 (a sala sem saída): explica a mecânica e não foi tocado (a s8 vai ser
   refeita); o enigmista recomenda tirar na refação.

**Para o narrador:** o texto da mensagem da recusa (`src/story/recusa.ts`, pt/en/es). **Para o cenógrafo:** nada obrigatório; se quiser, um
detalhe que se veja voltando no escuro (as cordas novas pendem ainda balançando quando a luz volta).

**O texto da mensagem (narrador, 06/12; decidido por recomendação, `CLAUDE.md` «Decisões de detalhe»):** «A Casa recusou» · «Tudo voltou ao lugar.» / «The House refused» · «Everything is back in place.» / «La Casa lo rechazó» · «Todo volvió a su lugar.». Seco porque é lido dezenas de vezes; a mesma família do aceite («A Casa leu»: a Casa sujeito, um verbo); diz o que aconteceu e nunca o porquê. Descartada: «A Casa não aceitou» · «Tudo como antes.» (o «não aceitou» é mais longo e soa como um quase; «como antes» não diz o que voltou).

## 160. A sala 18 do capítulo 2: A Balança Grande, o fim do capítulo (`?cap2=1`; enigmista, 06/12)

**O pedido.** Construir a s18 (a sala de fim do capítulo 2) atrás de `?cap2=1`, a partir do projeto aprovado (`docs/DIFICULDADE.md` §12: a viga dupla,
1 em 1944), com o contrato novo da recusa (§159); antes, fechar o elo fraco que o próprio enigmista tinha apontado (pular a lisa deixava 12
tentativas, ~6 min); ligar a s17 à s18 (tirar o pano `fundo` da grade); deixar o altar do Eco, a linha 2 e a passagem 2→3 para a etapa seguinte.

**O que ficou da ideia aprovada (nada da ideia mudou).** A balança grande com o prato do CRIME de um lado e a **viga da PENA** com dois pratos do
outro (tudo assenta: A = B e A + B = CRIME); quatro cestos **em V** (a perna queimada manda o cesto para o prato da outra), o **CINCO no braço** do
CRIME, um **GRANDE** e um **PEQUENO** nos braços de A e B; a **lisa** do CRIME é BOATO e só o giz a lê, com as mesmas palavras («CRIME IGUAL QUATRO
GRANDE BOATO»); a lei DOIS; a porta só com o estado final («PENA IGUAL CRIME CONFIRMADO» e «IGUAL TODOS CONFIRMADO»); o julgamento só sim ou não; a
mesma amarração; o mesmo N (1944).

**O elo fraco, fechado: a lisa agora é o boato VERDADEIRO que falta.** Com a lisa mentindo (a 3ª rodada), a lei sobre os três boatos à vista deixava
passar a verdade: quem não esfregava tinha 12 tentativas. Isso não tem conserto com a lisa falsa (se ela é falsa, os boatos da parede têm os mesmos
dois verdadeiros que os quatro). Com a lisa verdadeira, os três da parede têm um verdadeiro só; e foram escolhidos de modo que **quaisquer dois
arrastam o terceiro** (um triângulo, a lição «dizem o mesmo» do Tribunal e da s17, agora com três): a lei sobre eles dá **contradição**. Quem não
esfregou não tem o que chutar: a conta diz que falta uma frase. A lisa lida como confirmada (ignorando o BOATO) também dá contradição. A busca das
frases (um script do enigmista, fora do repositório) pediu ainda: pesos variados, a resposta fora de todo «chute de padrão», a unicidade sem teto de
peso (o jogador não sabe que um cesto pesa no máximo 9), e o maior número de tentativas para quem esquece a viga.
- **As frases:** confirmadas «CRIME IGUAL UM E GRANDE», «DOIS IGUAL QUATRO», «UM IGUAL DOIS E TRÊS», «TRÊS E CINCO IGUAL CRIME»; boatos «UM IGUAL
  TRÊS PEQUENO», «DOIS IGUAL PEQUENO», «CINCO E CRIME IGUAL QUATRO GRANDE»; a lisa; a lei. **Pesos:** UM 6, DOIS 1, TRÊS 5, QUATRO 1, CINCO 3, CRIME 8.
- **A solução:** esfregar a lisa; UM para A (queimar a perna de B), DOIS para o CRIME (a de A), TRÊS para B (a do CRIME), QUATRO para o CRIME (a de
  B), queimar o CINCO e o GRANDE; o PEQUENO fica; o dado de Peso no prato do CRIME. A 6, B 6, CRIME 8 + 1 + 1 + 2 = 12.
- **A régua (`tools/verify_c2_balanca_grande.mjs`, OK):** p1 = 1 em 1944; o testador ideal ~846 tentativas, ~11,8 h (a ~50 s a montagem); ao acaso
  ~13,5 h; T pensar ~35 min: 20 vezes, mais de 3 h. Quem pensa pela metade: sem a lisa, contradição; quem deduz que falta um boato verdadeiro e não
  acha a lisa, ~1,2 h; quem esquece a viga, 107 tentativas (~45 min), o elo mais fraco agora (e só depois de toda a dedução dos pesos); quem ignora a
  lei, ~2,6 h. Os 42 chutes «de padrão» não contêm a resposta. Faixa 4 (I 3, O 3, M 2, Inf 2, F 3).
- **O verificador agora LÊ a sala** (o bloco `SALA` de `c2balancagrande.ts`, como o da s17) e prova também: o triângulo e a contradição, com teto e
  sem teto (um resolvedor exato de inteiros ≥ 0); o que cada erro ensina, no código (`assenta()` sem destravar, `ctx.recusa`, `show` só no certo,
  nenhuma legenda, nada pisca; a recusa repõe tudo menos a lisa lida); a geometria (cada V assenta dentro do prato do gancho que segura, pendurado
  não fica em cima de prato, as cordas não cruzam as vigas, o que pende do braço cai fora do prato, os lugares de cada prato não se sobrepõem); o vão
  da grade da s17 acaba no vão do salão; a sala está na planta; o pano saiu.

**A sala no jogo** (`src/scene/rooms/c2balancagrande.ts`; BUILDERS depois da s17; o nome em `roomnames.ts`, «A Balança Grande» / «The Great Scale» /
«La Gran Balanza», provisório; o título dos autos SENTENÇA, a sugestão da tabela da ficha, provisório):
- **A planta:** o salão aprovado, sem mudar nada (`planta_cap2.py`: a caixa estimada virou uma `Room` com o mesmo retângulo, 58–78 × -22–-2, girada
  para o leste com a origem em (60,2, -12); o `assert` confere o retângulo). A face de dentro da parede da entrada fica em x 58,2 do plano: o corredor
  da porta da s17 (3,2 m) chega reto nela. `--checar`: nada se cruza, a face 4 intacta. A sala entra no `planta_cap2.json`.
- **O espaço:** entra-se num patamar a -12 (4 m acima do chão) e desce-se pela escada da parede da direita; a balança no meio, numa armação de quatro
  pilares e dois lintéis; as barras de ferro embaixo dos lintéis seguram os ganchos fixos dos V (a 7 m) e o da balança; a porta no fundo, no chão;
  o lugar do altar na parede da esquerda (um bloco de pedra, por ora), com a lei em cima; os boatos na parede da direita; as confirmadas nos pilares
  (na face de fora, para o caminho em volta); os rótulos CRIME e PENA. Na parede da entrada, à esquerda, o **vão** que vem da grade da s17 (4,8 m
  acima do chão de cá): a sala declara a s17 em `views`, e a s17 já declarava a s18.
- **O motor:** `makeMovel` (`pesoMovel.ts`) ganhou `eixo: 'z'` numa viga (a viga da PENA atravessada, em T; sem `eixo`, tudo como antes: as s14,
  s15 e s17 não mudam); o julgamento usa `assenta()` sem destravar (§159). `pesoCestos.ts` exporta `cestoFechado` e `plaqueMat` (a s18 usa o mesmo
  cesto); `makeLisa` é a de sempre. O V, o braço e as cordas em segmento são da sala. O contrato: `recomecar()` (as cordas, os cestos, as pedras e a
  balança; a lisa lida fica), `estado()`, `ctx.recusa` no erro, o dado volta para a mão.
- **A mira de Fogo (ajuda de EXECUÇÃO, que fica pela régua):** o dado de Fogo sobe ~2,3 m acima da mão, e as pernas dos V sobem até 7 m. A mira leva
  o arremesso ao ponto **alcançável** da corda mais perto do que se aponta (perto do cesto), confere o arco a partir da mão de verdade contra as caixas
  da sala (um cesto pendurado ou o CRIME no caminho apagam a mira) e, com a mira, a perna que clareou é a que queima. Sem ponto alcançável e livre, a
  corda não clareia (como «Longe demais»). A geometria foi ajustada por isso (a viga de cima com 2,4 m de braço e os ganchos a 7 m: o fundo dos V
  fica a 1,7–2,1 m). Medido no navegador: de lugares onde se pode estar, cada corda acende e queima de primeira.

**Testes:** `tsc`; `verify_c2_balanca_grande` (OK); `verify_c2_vocabulario` (a s18 exige TODOS e não ACENDER); `verify_c2_cestos` e
`verify_c2_movel` sem mudança; `planta_cap2.py --checar`; `verify_colisao --sala 43` e `--resolvidas` e `--sala 42`: zero buracos; `verify_i18n`;
`npm run verificar -- --tudo` (com a recusa nas salas que declaram estado, a s18 entre elas). **No navegador, com ações do jogo** (a mira e o
arremesso de Fogo, o posicionar do dado de Peso, o pincel do giz), no PC (1280 × 720) e no celular emulado (844 × 390, os botões POSICIONAR e
ARREMESSAR com toque): o erro (QUATRO para o CRIME e o dado em A: o escuro, «A Casa recusou · Tudo voltou ao lugar.», o estado de volta ao do começo,
o dado na mão), a lisa (lida, e lida depois da recusa), a solução (assenta, os IGUAL, a porta abre) e a porta (o fim da demonstração). Vídeo:
`docs/videos/s18.mp4`; fotos `docs/videos/c2s18_*.png` (o patamar, a máquina, uma confirmada, os boatos, a lei e o altar, o CRIME e a lisa, a recusa,
a resolvida; três do celular) e `c2s17_grade_salao.png` (a grade da s17, agora com o salão atrás).

**O que fica para depois.**
- **[etapa seguinte, enigmista]** o altar do Eco (a pedra que racha, o nicho, a cena), a linha 2 «PENA IGUAL CRIME BOATO» a giz e a passagem 2→3: o
  lugar é o bloco na parede da esquerda, embaixo da lei; hoje a solução abre a porta do fundo, que fecha a demonstração.
- **[cenógrafo]** a arte inteira (o funcional legível está aqui): o salão de 28 m (as portas da espiral nas paredes, a borda do Mirante e da s15 lá
  em cima, a escada de serviço do atalho, que a planta põe nas paredes do fundo e da esquerda: o espaço está livre); a armação «em pedra e bronze»;
  a luz das leituras (os boatos gastos e a lei ficam escuros; a tábua da porta é pequena); a amarração legível de cima e de baixo; o vão da grade (a
  balança mal se vê da s17). **No Mirante**, o salão provisório (`buildHall` em `c2mirante.ts`) continua: quando o cenógrafo levar o salão para a
  s18, o bloco sai e o Mirante ganha `views` da s18 (o comentário dele já diz isso); a grade da s5 também espera a s18 (o pano `vista`).
- **[narrador]** o nome da sala (provisório, nos três idiomas), o subtítulo (provisório: «Tudo aqui pende de alguma coisa.» / «Everything here hangs
  from something.» / «Aquí todo cuelga de algo.»), o título dos autos (SENTENÇA, provisório) e as frases em glifo da sala (as do enigmista, só com
  palavras ensinadas). A lisa dizer a verdade muda a leitura de «CRIME ... BOATO» na história (o boato do crime era verdade): conferir com a linha 2
  do altar, que vem depois.
  **Feito (narrador, 06/12; `docs/cap2/textos.md`, «A Balança Grande»):** o nome fica («The Great Scale»; o espanhol vira «La Balanza Grande»); a
  legenda «Lá de cima, parecia menor.» / «From up there, it looked smaller.» / «Desde arriba parecía más pequeña.»; os autos AGORA (par com o ANTES
  da s17; SENTENÇA já é da Biblioteca); sem pensamento nem fala do dado; as frases ficam; a lisa verdadeira não contradiz a linha 2, reforça
  (o crime fechado, conhecido só por um boato que se cumpre, B9; o «Que crime?» do altar fica), e os dois boatos falsos da parede seguram o
  equilíbrio dos finais (registrado em `HISTORIA.md` F2).
  **Feito (cenógrafo, 06/12): a arte do salão** (ver «A arte», logo abaixo). Fica para depois só a grade da s5 (o porquê está lá).

### 160.1 A arte da Balança Grande (cenógrafo, 06/12)

**A intenção.** O fundo do poço de 28 m onde a Casa pesava os condenados: quem esperava descia a espiral (as portas de 12 a 16 abrem para o vão, cada
uma na altura dela), quem assistia ficava na galeria do Mirante, os carregadores desciam pela escada de serviço. Clima: peso e altura, pedra molhada
e escura, bronze gasto. Ponto focal: a máquina, acesa por dentro e de cima; os cantos no escuro. O olho, do patamar: a armação com as quatro chamas,
os pratos, e para cima a corrente do lampião que some no escuro; os pés: a escada da direita, a volta em torno da armação lendo os pilares, os
boatos, a lei, a porta.

**O que mudou** (o puzzle não: o bloco `SALA`, as cordas, os ganchos a 7 m, os V a 1,7–2,1 m, as pernas, os pratos, a lisa, os textos e onde eles
estão ficaram como estavam; `verify_c2_balanca_grande` passa sem mudança).
- **`rooms/c2salao.ts` (novo): o salão.** Rodapé de pedra lavrada; uma cornija em cada andar da espiral (6, 10, 14 e 18 m: contando as faixas se lê a
  fundura), cortada nos vãos; as cinco **portas da espiral** que o Mirante desenhava (cegas, com o balcãozinho; a da s16 sem título, HISTORIA F2;
  uma só com tocha, a da s13, a «outra margem» vista do Mirante); a **boca do atalho da s5** na parede da esquerda (escura, a 2 m do chão, com o
  escorrido do ar frio); três vigas de ferro no teto; a **corrente de carga com o lampião** na frente da armação, a 9,4 m (acima do mais alto que um
  arremesso chega; acende de frente as plaquetas, as bandejas e a lisa, que olham para +z, e não fica entre o Mirante e a balança); a **escada de
  serviço** do atalho (`planta_cap2.py`, ATALHOS2), no perfil do Mirante: do patamar da varanda desce rente ao fundo e à esquerda, degraus em balanço
  com mísulas e parapeito, trancada embaixo por um portão (o jogador não entra embaixo onde ela é baixa; o dado bate nos degraus); o **lajeado** da
  armação (lajes maiores e mais claras, com moldura); o gasto do chão na volta da armação, na frente dos pratos e até a porta; a água que pinga da
  varanda no canto do fundo; uma vela e riscos de contagem embaixo do patamar. A **borda da galeria** na parede da direita: a parede da s18 acaba
  embaixo do Mirante (23 m no fundo, 21 m no pátio) e uma cornija em mísulas faz a borda em que o chão dele pousa.
- **A armação em pedra e bronze** (`dressArmacao`): sapata e duas cintas de bronze em cada pilar (acima da tábua e da tocha), a chapa embaixo do
  capitel, as braçadeiras que abraçam os lintéis, as pontas encapadas e o olhal grande do gancho da balança. **A balança é de bronze**: o motor
  (`makeMovel`) recebe o bronze no lugar do ferro (viga, estribo, bandejas, correntes), e cada viga ganha uma capa fundida (`dressBeam`, que gira com
  ela; `pesoMovel.ts` só passou a expor `beam` em `MovelViga`, nada mais muda nas outras salas). O bronze é oliva e pouco saturado de propósito: quente,
  sob as tochas, as bandejas (onde o dado pousa) liam laranja-vermelho, como brasa.
- **A luz** (em `c2balancagrande.ts`): quatro tochas nas faces de DENTRO dos pilares, a 4,4 m (rentes ao pilar, dentro da folga da caixa dele; acima
  dos arremessos), acendem a máquina dos quatro cantos por igual; o lampião, de cima e da frente; a luz fria do vão em cima do meio da máquina. As
  **leituras**: os boatos em pedra ESCURA (a cal gasta lê nela) com uma tocha em cima da tábua do meio, a 1,8 m; a lei com uma tocha em cima, embaixo
  da escada (a fumaça bate nela); **a tábua da porta maior** (glifos de 0,33 m em vez de 0,26, numa pedra escura de 3,6 × 1,6 m; o texto e a ordem
  são os da SALA, o tamanho é constante da arte, `PA`) com as duas tochas ao lado, a 1,8 m. As duas portas do fundo ficaram sem tocha (as chamas
  delas caíam atrás da balança, do patamar).
- **A vista da s17** (`c2ensaio.ts`): pelo vão reto da grade só se via a parede da esquerda do salão (a balança fica ~30° à direita). O vão agora abre
  em **derrame**: a parede da direita do túnel corre em diagonal e o chão desce 0,8 m até a boca do salão, que se abre do vão de 2,2 m (o que o
  verificador confere, `SALA.vao`, intocado) até 3,8 m e até o nível do patamar (`BOCA`). Do meio da grade, a balança entra no quadro, acesa.
- **O Mirante** (`c2mirante.ts`): o salão provisório (`buildHall`, a névoa do fundo e os ajudantes dele) saiu; o Mirante declara `views` da s18 (a
  caixa é só a boca, na altura da galeria: a passagem vale dos dois lados, e a caixa do poço inteiro punha o Mirante no desenho da s18 o tempo todo)
  e ganhou as caixas do dado das massas de lá (pilares, lintéis, patamar). Da varanda se vê a balança de verdade lá embaixo, marcada pelas quatro
  chamas da armação e pelo lampião. A s18 NÃO desenha o Mirante (custava ~190 desenhos a cada olhada para cima): no alto da parede da direita fica um
  pano escuro de um lado só (do Mirante ele não existe) e, embaixo, a laje e as mísulas da varanda, por dentro das do Mirante.
- **Desempenho**: os decalques (fuligem, gasto, umidade, títulos, fundos escuros) viram um desenho por material (`mergeFlatSince`); a capa das vigas e o
  lampião, um por material; o lote do salão e o bronze não projetam sombra (uma caixa do tamanho do salão era redesenhada seis vezes por luz com
  sombra); o teste do arco da mira de Fogo (`arcoLivre`) só olha as caixas que encostam no volume do arco (o mesmo teste, mais barato).

**Testes.** `tsc`; `verify_c2_balanca_grande`, `verify_c2_vocabulario`, `verify_c2_constelacoes`, `verify_i18n`; `verify_colisao` da s18 (e
resolvida), da s17 e do Mirante: zero buracos; **resolvida no navegador com ações do jogo** (as seis cordas da solução acesas pela mira e queimadas
pelo arremesso de Fogo, de lugares onde se pode estar; o dado de Peso posicionado no prato do CRIME: «certo», a porta abre). Fotos `docs/videos/
c2s18_arte_*.png` (PC e `_celular`, 844 × 390 com toque); vídeo `docs/videos/s18_arte.mp4` (o passeio, a solução, a grade da s17 e a varanda do
Mirante). **Quadros no celular emulado** (`verify_desempenho`, Pixel 7, CPU 4×; neste ambiente nem a versão de antes cabe no orçamento, então vale a
comparação): s18 335 chamadas e 68 mil triângulos contra 295 e 55 mil antes, trabalho p95 ~65–75 ms contra ~57–66; s17 724–852 chamadas contra
763–826 (a medida oscila muito aqui; repetir num aparelho de verdade).

**Para depois.**
- **A grade da s5** não abriu: o corredor do atalho é reto (11 m, 2 m de largura), e por ele se vê uma fatia de ~10° da parede da direita do salão,
  onde estão as tábuas dos BOATOS, não a balança (que fica ~31° fora do eixo). Abrir o pano mostraria os boatos de longe, e não o objetivo. A boca
  já está na s18; para a vista «o objetivo, 30 m antes» da planta, o corredor precisa virar ou abrir em derrame no fim (mexe na planta: decisão do
  Pedro). O pano `vista` fica.
- Da varanda do Mirante a máquina se lê pelas chamas mais do que pela forma (o motor dá as luzes de verdade às chamas de perto): se o Pedro quiser
  mais, uma prioridade de luz para a sala vista (motor), não mais luz na sala.
- O altar do Eco (etapa seguinte): o lugar está livre embaixo da lei e da escada de serviço, já com luz.

## 161. O altar do Eco, a linha 2 e o fecho do capítulo 2 (`?cap2=1`; enigmista, 06/12)

**O pedido.** A etapa seguinte da s18 (§160): o altar do Eco (a pedra que racha, o nicho, a cena), a linha 2 «PENA IGUAL CRIME BOATO» a giz, a face
nova do dado (o ECO, face 1, glifo DE NOVO) recebida como o Peso foi no Tribunal, e a passagem 2→3 até o cartão «DOIS · A Medida» e um fim de
demonstração claro. Nenhuma sala do capítulo 3 (a planta vem antes). O Eco não funciona como mecânica ainda: é recebido, aparece no dado e no
caderno e fica salvo. Nada disto é puzzle novo.

**O que o jogador vê, do julgamento ao cartão.**
1. O dado de Peso no prato do CRIME com a montagem certa: os ferrolhos correm, as vigas ficam no meio, os IGUAL acendem, a frase da porta acende. **A
   porta não abre.** 2 s depois, a pedra do altar (parede da esquerda, embaixo da lei) **racha**: pó, um fio de luz nas frestas, a câmera vira para ela.
2. «Empurrar a pedra»: ela recua e desce para dentro do bloco. No tampo, a giz, a **linha 2**; no chão do nicho, talhado e ainda apagado, o **DE
   NOVO**. O dado olha para dentro: «EU DENTRO» · «VOCÊ ESPERAR» (as mesmas palavras do Tribunal: o ritual se repete). Lida a linha 2, uma vez, sem
   travar: «**Que crime?**».
3. O dado ficou no prato do CRIME: E/AGIR o recolhe, como em todo lugar (o rótulo «Pôr o dado» só aparece com ele na mão; nenhuma legenda). «Pôr o
   dado»: a cena do motor (`ctx.altar`, a mesma do Peso, 11 s, sem pular): o dado entra devagar, a pedra fecha, a luz acende lá dentro (o marco
   `eco`; o DE NOVO vai para o diário), a pedra abre com o DE NOVO do fundo aceso e o dado sai com a face nova virada para o jogador e volta à mão
   na face 1 (o glifo DE NOVO acende nela, §147).
4. O dado comemora: «DE NOVO» (alegre) · «DE NOVO» (a face nova demonstrada na própria fala) · «VOCÊ ABRIR LIVRO». O caderno pulsa; aberto, cai na
   página das faces, o DE NOVO entra a tinta no 3º cartão e o pensamento «Agora são três.» (§149).
5. Ao guardar o caderno (ou ~10 s sem abrir), «**PLACA**»: a placa de pressão da porta **sobe do chão** e a câmera vira para ela (o dado olha de
   novo a cada 25 s). O dado de Peso parado nela abre a porta (os lampiões acendem).
6. Pela porta: a **passagem de fecho**. O olhar volta para a balança (pelo arco, ela inteira), a Casa pende e os pratos oscilam e voltam ao IGUAL (o
   molde 2→3 de `docs/cap2/cena_entre_capitulos.md` §9), o dado na mão vira para a face do Eco, o cartão **«DOIS · A Medida»** com a linha 2 a giz e,
   por cima dele, **«Fim da demonstração»** (como o capítulo 1 fazia sem o capítulo 2). Pode-se pular segurando, como a 1→2.

**As decisões (e o porquê).**
- **A aceitação não abre a porta; a saída é a placa.** É a ficha aprovada (`docs/cap2/puzzles.md`, a 2ª rodada da s18: «em vez de abrir a porta, a
  pedra do altar racha»; §3.6 item 4 e a decisão 8: «a placa de sempre, «PLACA»», aprovado) e o que o Tribunal faz. Se a porta abrisse no julgamento,
  o Eco seria opcional e o capítulo poderia acabar sem ele. Fica uma rima: o fim do capítulo 2 repete o fim do 1 (DE NOVO), e a placa pede a face
  de antes, o Peso, que o capítulo inteiro ensinou.
- **A placa fica embaixo do chão até o «PLACA».** No salão do puzzle, com o Peso na mão, uma placa à vista seria uma peça a mais para testar (e o
  dado nela não faria nada): um engano no meio da sala mais difícil do capítulo. Ela só aparece depois do altar, quando já não há puzzle.
- **O DE NOVO no chão do nicho, não na parede de trás.** Na parede de trás ele não se via de pé: a borda de cima da boca (a 0,78 m) tapa o fundo
  (a 0,85 m de profundidade) para quem tem o olho a 1,6 m e está a menos de ~3,6 m (1,07 × 0,85 / 0,25). No chão, na metade da frente, ele se vê
  de pé; «o fundo do nicho» do `textos.md` vale nos dois sentidos. Escondido até a pedra abrir (atrás dela, a leitura o pegaria pela pedra).
- **O «Que crime?» não espera a cena:** se o jogador puser o dado antes de o pensamento sair, ele não vem depois (cairia em cima do «DE NOVO»).
- **DE NOVO passa ao capítulo 2 no léxico** (`tools/lexicon.mjs`; era 3): o item 16 de `textos.md` §7, aprovado pelo recomendado, «se acender no
  altar do fim do cap. 2». O achado é o efeito: o glifo do nicho acende junto com a face nova, que mostra o mesmo glifo.
- **O dado na face do Eco no fecho:** a 1→2 põe na mão a face do capítulo que vem (o Peso); a 2→3 põe o Eco. O Eco não faz nada ainda: arremessado,
  é um dado leve que quica (a física da face 1 já existia), e nenhuma sala reage a ele.
- **A força de pista sobre o Escrivão: zero** (nada dele nem dela no altar; nada entra na tabela E3). **Nenhum final empurrado:** o «DE NOVO» do dado
  é o nome da face nova (o item 17 de `textos.md`, aprovado), dito como o «IGUAL» do Peso, sem frase nem marca.

**O código.**
- `rooms/c2altareco.ts` (novo): `makeAltarEco`, o altar no volume do bloco de antes (`SALA.altar`, 1,8 × 0,95 × 0,95 m, a capa a 1,05): a boca de 0,5 m,
  a pedra (a mesma rachadura do Tribunal), as frestas, a luz de dentro, o pó, a linha 2 deitada no tampo (`LINHA2`, a do `chapters.ts`), o DE NOVO
  no chão do nicho, os estados do Tribunal (sealed, cracked, pushing, open, ritual, done), as falas, o caderno (`setNewFace(1)`) e o «PLACA».
  `begin(solved)`: com o marco `eco`, o nicho aberto e vazio, a linha e o DE NOVO aceso; sem ele e com a balança aceita, a pedra rachada à espera.
- `rooms/c2balancagrande.ts`: o bloco do altar virou o `makeAltarEco`; a placa (a de `pressurePlate`, a mesma cara) escondida 9 cm abaixo do chão,
  sobe em 1,2 s quando o altar disse «PLACA»; a porta segue `plateOpen` (o dado de Peso parado na placa, com o Eco ganho); `holdsDie` segura o dado
  na placa; `exitReached` pede a placa e `entrou` (um jogo carregado no vão da porta, depois do cartão, não recomeça o fim antes de um passo para
  dentro); `fecho` (o olhar e `pende`, que solta as vigas 2° e deixa a mola trazê-las de volta ao IGUAL); `skip()` lê o marco `eco`.
- O motor: `Room.fecho` (`types.ts`); `startPassage('fim', n)` (`engine/passage.ts`: o olhar, o `pende`, o cartão do capítulo `n`, a face da mão);
  `frame.ts`: a última sala com `fecho` no capítulo 2 chama `startPassage('fim', 2)`, marca `cap2` (`progress.ts`, marco novo) e conta as gemas do
  capítulo 2 para a tela de fim. O cartão de fecho do capítulo 2 já existia (`chapters.ts`, `ChapterCard`).
- `book/book3d.ts`: `FACE_THOUGHT[1]` = «Agora são três.» · «O símbolo que acendeu atrás da pedra.» (narrador, 06/12: a 2ª linha ecoa a forma da do
  Peso e amarra o DE NOVO ao chão do nicho; `docs/cap2/textos.md` §5, «O fecho, revisto»).

**Salvar e carregar** (o salvo guarda a sala e `solvedHere`; o resto vem dos marcos): **antes do altar** (balança aceita, sem o Eco): carrega com a
pedra rachada, a porta fechada, a placa embaixo; **depois do altar** (com o Eco): o nicho aberto e aceso, a placa em cima e a porta aberta (o «PLACA»
não se repete), a face 1 liberada; **depois do cartão**: o jogador no vão da porta, sem passagem nem tela de fim; um passo para dentro e sair de
novo toca o fecho outra vez. Conferido no navegador recarregando a página nos três pontos.

**A boca do vão da s17 (aviso do cenógrafo).** `BOCA` (constante de arte, 3,8 × 3,1 m) é maior que `SALA.vao` (2,2 × 2,4 m, o que o verificador
confere). O verificador agora confere a BOCA também: contém o vão; fica acima do patamar (a parede embaixo dele continua cheia); abre sobre o vazio,
1,6 m à esquerda da guarda do patamar (ninguém chega nela; o dado não passa de Z1, `clampDie`); a vista da s17 usa a caixa da BOCA. A colisão da s18
(`verify_colisao`, no `--tudo`) continua sem buracos.

**O verificador** (`tools/verify_c2_balanca_grande.mjs`, OK; a parte nova é a (7), e a BOCA na (6)): a face 1 pelo marco `eco` na cena do motor, o
DE NOVO no diário no brilho, a face 1 com o glifo DE NOVO e o léxico no capítulo 2; a linha 2 do altar igual à do cartão; a linha a giz escondida
até a pedra descer; o DE NOVO escondido atrás da pedra; a pedra só racha com a balança aceita; nenhuma legenda nem pisca no altar; a aceitação não
abre a porta; a porta só com o dado de Peso na placa e o Eco ganho; a placa só sobe depois do «PLACA»; a saída pede a placa; o salvo do meio; a
passagem de fecho; e a geometria (onde ficar na frente da pedra, a 2,4 m do pilar mais perto; a placa longe de pilar, rótulo e prato).
`verify_c2_vocabulario`: o altar mostra o DE NOVO por efeito (era «eco», mas o glifo da face 1 é o DE NOVO), a linha 2 por frase e as falas.

**Testes.** `tsc`; `verify_c2_balanca_grande`, `verify_c2_vocabulario`, `verify_i18n`; `npm run verificar -- --tudo`. **No navegador, com ações do
jogo** (as seis cordas pela mira e o arremesso de Fogo, o dado de Peso posicionado no prato do CRIME, E/AGIR na pedra e no nicho, o caderno pela
tecla J, o dado de Peso posicionado na placa, andar pela porta), no PC (1280 × 720) e no celular emulado (844 × 390, os botões AGIR e POSICIONAR e o
botão do caderno por toque): do julgamento ao cartão e à tela de fim, sem erro no console; e as três recargas. Vídeo: `docs/videos/fim_cap2.mp4`
(a montagem acelerada 3×, depois tudo em tempo real); fotos `docs/videos/c2s18_fim_*.png` (PC e `_celular`).

**Para depois.**
- ~~**[narrador]**~~ **Feito (narrador, 06/12; `docs/cap2/textos.md` §5, «O fecho, revisto»):** o caderno ganha a 2ª linha «O símbolo que acendeu
  atrás da pedra.» / «The symbol that lit up behind the stone.» / «El símbolo que se encendió detrás de la piedra.»; o «Que crime?» fica onde está
  (lido no tampo, depois do balão, antes de pôr o dado; não volta depois do «PLACA»); a tela de fim fica com o título e sem frase nova, e as gemas
  passam a duas frases por outra regra: «Ainda havia gemas escondidas pelo caminho.» se faltou alguma do capítulo, «Você achou todas as gemas
  escondidas.» / «You found every hidden gem.» / «Encontraste todas las gemas escondidas.» se achou as três. **[motor]** o `gem` do `onComplete`
  vira «todas do capítulo» (`frame.ts` e `passage.ts`, hoje `cx.gems > 0`) e o `gemFound` do `App.tsx` vira a frase nova (hoje «Você achou uma gema
  escondida.» mente para quem achou duas ou três, no capítulo 1 também).
- ~~**[cenógrafo]**~~ **Feito (cenógrafo, 06/12; §161.1):** o relevo de JULGAR acima do altar; a placa vista do altar; o nicho e a pedra; o brilho
  do DE NOVO no nicho.
- **[sonoplasta]** o 2→3 do molde: «a face nova mostrada no som: os passos voltam atrasados, o 1º eco»; o som da placa subindo (hoje `plateUp`); o
  tremor do fecho usa o mesmo do 1→2.
- **[motor]** o 2º «DE NOVO» do dado menor e mais claro, como um eco (`textos.md` §5; hoje dois balões iguais); `stats.event` ainda conta o fim do
  capítulo 2 como `fim-capitulo-1` (o tipo `StatEvent` não tem o 2).
- **[Pedro]** o fecho para na tela de fim enquanto o capítulo 3 não tem planta; quando tiver, a descida (escada escavada, da cantaria à rocha) e o
  cartão «TRÊS · As Testemunhas» entram no lugar da tela.

## 162. O som do fim do capítulo 2: o 1º eco, a placa subindo e o salão de 28 m (`?cap2=1`; sonoplasta, 06/12)

**O pedido** (a etapa do sonoplasta do §161): o 1º eco do molde 2→3 («a face nova mostrada no som: os passos voltam atrasados»,
`docs/cap2/cena_entre_capitulos.md` §9); um som próprio para a placa que sobe do chão (usava o `plateUp`, a placa que volta depois do peso); a pedra
do altar se faltasse; e o «quarto» do salão de 28 m. Gravações reais, sem mexer na música, nos textos nem no puzzle; nas salas, só as linhas de som.

**O que havia.** O fecho tocava a `fanfare` (a Casa inteira se mexendo) e o «O Poço» do cartão, e nada do Eco além da assinatura da face na troca
(`faceMark`, o toque e o toque de novo 0,40 s depois). A placa da porta subia com o `plateUp` (0,75 s, leve: uma placa voltando) numa subida de 1,2 s.
A pedra do altar rachava e descia com os sons do Tribunal (`altarCrack`, `altarPush`). O salão era `ambience: { size: 1.4 }` (o motor corta em 1):
a mesma sala grande de qualquer sala do capítulo 2, com a reverberação «de teto baixo» do capítulo (cauda 0,82, reflexão de perto 1,3), sem a gota
da varanda (que se vê) e sem nada lá em cima.

**O que mudou.**
- **O 1º ECO (`Sfx.echoSteps`, chamado pela passagem de fecho, `engine/passage.ts`, 6,2 s depois do começo do tremor).** O motor lembra os últimos
  passos do jogador (quando, qual gravação, como tocou); na quietude depois do tremor (depois do último baque da `fanfare`, antes de o cartão
  escurecer, com o dado abrindo os olhos), **os últimos passos que ele deu até a porta (três) voltam do salão**: as mesmas gravações (a placa, se ele
  pisou nela, e a pedra), no mesmo pé e no mesmo ritmo (10% mais espaçado), cada um mais longe que o anterior (mais baixo, mais abafado, mais cauda), como se voltassem andando para dentro do salão; e
  o último ainda se repete 0,40 s depois, a mesma assinatura do Eco na troca de face. Não é a reverberação da sala: é a sequência dele, devolvida
  inteira e tarde, de frente (ele está olhando para a balança, por onde veio). Sem caminhada lembrada (um jogo carregado no vão da porta), quatro
  passos de pedra no ritmo de quem anda. **A força de pista sobre o Escrivão é zero** (HISTORIA.md E2): nunca um passo que ele não deu, nenhum
  passo de outra pessoa, nada vindo de trás; são os dele, os mesmos, e mais longe.
- **A placa subindo do chão (`'plateRise'`, `plate_rise.mp3`, 1,65 s).** O mecanismo solta embaixo do chão (um tranco de mecanismo de verdade, mais
  grave, e o peso do pedregulho); a laje sobe raspando, com o raspar de pedra e o ferro da guia (o trilho) acompanhando a velocidade da subida da
  sala (devagar, depressa, devagar); aos 1,2 s, quando ela chega, assenta rente ao chão com o baque da pedra e a lingueta cai. Um terço da energia
  da subida fica entre 500 Hz e 4 kHz (o alto-falante do celular a deixa passar; só o grave sumiria nele). Mais pesada que a placa voltando e
  abaixo da porta: pico do volume momentâneo −17,7 LUFS (o `plateUp` −20,6; a porta −13,4). `c2balancagrande.ts`: a linha do `ctx.sfx` passou de
  `'plateUp'` para `'plateRise'`.
- **A pedra do altar: sem mudança, de propósito.** O altar do Eco repete o do Tribunal (as mesmas palavras do dado, «o ritual se repete», §161): a
  mesma rachadura e o mesmo arrasto são a rima do DE NOVO. No salão, a cauda maior e o eco do poço já os deixam maiores sem trocar nada.
- **O quarto do salão (`rooms/c2salaoSom.ts`, `salaoAmbience()`; a sala declara numa linha).** Um campo novo e opcional, `Ambience.quarto`: o que
  uma sala muda no quarto do capítulo (`ChapterRoom`, só os campos que quiser; o motor monta a mistura só quando a sala muda). O salão é o fundo
  de um poço de 28 m, 20 × 20 m, nada de teto baixo:
  - a cauda longa inteira (`sizeK` 1), menos reflexão de perto (`nearK` 0,7: as paredes longe), o eco um pouco menos abafado (`verbLP` 3,8 kHz);
  - o **eco do poço** (`shaft`, novo no motor): o chão devolve ao teto e o teto ao chão (28 m, ida e volta 0,165 s) e uma parede à outra (0,118 s),
    abafados e repetindo baixo, a partir dos mesmos sons que já iam para a reverberação (os passos, o dado, as portas). Só processamento, um
    atraso com realimentação; nenhuma outra sala o usa (nasce em zero);
  - **o ar lá em cima:** um fio de vento grave e constante (o ar que corre pela borda aberta da galeria do Mirante, a 23 m), um pouco mais perto
    dela no patamar, e o ar frio que escorre da boca do atalho da s5, só de perto (com uma rajada rara ali);
  - **a gota da varanda:** o ponto de gota na poça do canto do fundo, onde a gota que se vê cai (`c2salao.ts`); as gotas «de fundo» do capítulo
    caem mais vezes lá longe e mais vezes grandes (de 20 m, numa poça);
  - o ferro e as correntes da Casa um pouco mais frequentes (de 22 a 55 s em vez de 28 a 70): o poço os traz de cima.
  Nada disso cobre o que se precisa ouvir: o ar é grave e baixo, as gotas e o ferro esperam os momentos calmos.
- **Testes de som** (`audioRender.ts`): as operações `echo` e `faceMark`, para as faixas de demonstração.

**Fontes novas:** `mechanical1.wav` e `lightclunk1.wav` do **Mechanical Sounds** de bmaczero (CC0, https://opengameart.org/content/mechanical-sounds,
a mesma página das travas da placa de pressão, licença conferida); o resto da placa vem de pacotes que o jogo já tinha (bonebrah, AntumDeluge, bart,
rubberduck, themightyglider). `tools/fetch_audio.sh` (7ª leva), `tools/build_audio.py` (7ª leva: `python3 -I tools/build_audio.py <pasta> public/audio
plate_rise`), `public/audio/CREDITS.txt`. Um arquivo novo, 14 KB; o áudio foi de 3,95 para 3,96 MB (em bytes; o `du -sh` diz 4,5 MB, pelos blocos do disco). `AUDIO_VERSION` 12 (o cache do `sw.js` fica
para quem commitar).

**A faixa de demonstração:** `docs/cap2/som_fim_cap2_demo.mp3` (a ordem em `docs/cap2/som.md` §7).

**Para depois.**
- **[Pedro]** ouvir o 1º eco no jogo: o «O Poço» do cartão começa a entrar junto com o primeiro passo devolvido (7,5 a 7,8 s, bem baixo no
  começo). Medido na faixa, os dois primeiros passos ficam ~10 dB acima do fundo no agudo e o terceiro já divide espaço com o coro; se o eco
  passar despercebido, o próximo passo é atrasar a entrada da música ~2 s só no fecho do capítulo 2 (`passage.ts`, o `wait` do `scene('title')`:
  é a música, decisão do Pedro).
- **[capítulo 3]** a descida e o cartão «TRÊS · As Testemunhas» (quando houver a planta): os passos na escada escavada podem já voltar com eco, o
  Eco como a face que chega.

### 161.1 A arte do altar do Eco (cenógrafo, 06/12)

**A intenção.** O lugar onde a Casa recebe o dado, parente do altar do Peso no Tribunal (o bloco, a capa, o degrau, a boca no meio, a mesma pedra
que racha), mas falando a língua do salão de pesos: maciço, em pedra escura, embaixo da lei. Durante o puzzle ele fica QUIETO (na sombra da escada,
sem nada que chame o olho); depois do julgamento ele vira o foco: a rachadura, o fio de luz, a boca que se lê de longe como uma porta. O que o
jogador PRECISA ver: a pedra rachada, a boca aberta, a linha 2 no tampo, o DE NOVO no chão do nicho, a placa quando sobe. O que ele PODE notar: o
relevo de JULGAR (quem pesa um no outro) entre o altar e a lei, como um retábulo.

**O que mudou.**
- **`rooms/c2altareco.ts`.** O CORPO em pedra escura de um bloco só (`tabuaMat`, a pedra das tábuas da Casa): na mesma cantaria da parede ele sumia
  nela (as fotos de antes). O tampo, a BASE (o degrau do Tribunal, 9 cm) e uma MOLDURA embaixo do tampo (4 cm para fora) em pedra lavrada clara; a
  boca com OMBREIRAS, VERGA e SOLEIRA claras (rentes à face: 6 mm; a soleira sai 5 cm, o lábio por onde o dado entra). A PEDRA é da mesma pedra
  escura do corpo, com a textura em metros. A RACHADURA passa da pedra para a face do bloco quando racha (um decalque com luz: o sulco escuro e a
  LASCA clara, que é o que desenha a fenda na pedra escura; as brasas perto da boca num mapa de emissão, acesas só enquanto a pedra está rachada);
  depois de aberta ela fica, fria (o altar fica partido). As frestas de luz passaram para a frente da moldura. O INTERIOR do nicho (o fundo e o
  forro) esquenta com a luz de dentro na cena e fica com uma brasa depois; o DE NOVO aceso ganha um HALO no chão do nicho (o ouro da escrita da
  Casa, como o halo do IGUAL no Tribunal); uma POÇA de luz vaza para o chão na frente da boca enquanto há luz lá dentro e a boca está aberta.
- **`rooms/c2salao.ts`.** O **RELEVO DE JULGAR** (`achadoRelief`, a série dos achados de `textos.md` §4: a balança cuja haste desenha o glifo, o
  vulto num prato, a tábua no outro; o rótulo `julgar` embaixo) entre o tampo e a lei: a tábua nasce atrás do tampo e a capa dela para 11 cm embaixo
  da lei; rótulo de 0,18 m a 1,28 m (acima do tampo, longe da linha 2, que fica deitada nele); tom 0,62 (a s13 usa 0,5: aqui fica longe da tocha).
  E **`plateReveal`**, a placa da porta subindo: a JUNTA escura de 5 cm em volta (o vão de onde ela saiu), o PÓ ASSENTADO em volta (uma mancha fosca,
  com luz de verdade, que dobra o que se vê dela de longe) e o PÓ no ar ao subir (1,6 s, junto com o olhar da câmera). Nada disto existe antes do
  «PLACA»; num jogo carregado com o Eco, ela aparece em cima, sem pó no ar.
- **`rooms/c2balancagrande.ts`.** Só três linhas: o `import`, o `plateReveal` criado junto da placa e chamado no `update` dela.
- **`tools/verify_c2_vocabulario.mjs`.** A s18 mostra também `figura: julgar` (o relevo).

**O que ficou intocado, de propósito.** O puzzle e a sequência inteira (a pedra só racha com a balança aceita, a placa embaixo do chão até o «PLACA»,
a porta só pela placa, os tempos, as falas, os textos, o `T(...)` de tudo); o VOLUME do altar (as caixas do dado e o retângulo do jogador são os de
antes; a base e a soleira ficam dentro do retângulo); o tampo (o mesmo volume e a mesma pedra clara: a linha 2 a giz continua lendo); o DE NOVO
(`DNX`, `OY0`, `OW`, o tamanho). **A linha de visão do DE NOVO** (o verificador, parte 7): nada sai acima da boca a ponto de entrar no raio. A
verga sai 6 mm (com ela, quem está a 0,6 m da frente vê o chão do nicho a partir de 0,588 m da parede; o glifo começa em 0,598); a moldura do tampo
sai 4 cm e fica 12 cm acima da boca (o raio passa por baixo dela). A placa é a de sempre (a mesma cara, o mesmo lugar, a mesma altura). Nenhuma luz
nova (a poça, o halo e o pó são decalques; a luz do nicho é a do enigmista), nada pisca, nada imita peça de puzzle.

**A placa vista do altar.** A 11 m, com o olho a 1,6 m, uma placa de 7 cm de altura fica com 4 a 5 pixels de altura: a geometria manda. Sem pôr luz
nela, o que a recorta do lajeado agora são a junta escura e a mancha do pó assentado (a placa ocupa o dobro na tela), e o momento em que ela sobe
é marcado pelo pó no ar, junto com o olhar da câmera e o «PLACA». De perto (5 m) ela se lê inteira.

**Desempenho** (`verify_desempenho`, Pixel 7 emulado, CPU 4×, a sala como o jogador a encontra): 348 → 351 chamadas de desenho (o material
escuro do corpo, o relevo e o rótulo), 69 mil triângulos (igual), 16 luzes e 1 sombra (igual); o trabalho do quadro p95 deu 117,9 ms antes e 71,9
depois: a medida oscila muito neste ambiente (o SwiftShader e as outras sessões), vale como «não piorou». Depois do julgamento entram até seis
desenhos (a rachadura, o halo, a poça, a junta, o pó assentado, o pó no ar), cada um só enquanto aparece.

**Testes.** `tsc`; `npm run build`; `verify_c2_balanca_grande` (OK, a parte 7 inteira); `verify_c2_vocabulario`; `verify_i18n`; `verify_colisao
--sala 43` e `--resolvidas`: zero buracos; `npm run verificar -- --tudo`. No navegador, PC (1280 × 720) e celular emulado (844 × 390, com toque):
o altar selado, rachado, aberto, a cena e o estado final, de perto, a 3 m, a 4 m e do outro lado da armação; a placa do altar e de perto; e a sala
**resolvida com ações do jogo** (as seis cordas pela mira e o arremesso de Fogo, o dado de Peso no prato do CRIME, E/AGIR na pedra e no nicho, o
caderno, o dado de Peso na placa, a porta aberta). Fotos `docs/videos/c2s18_altar_*.png` (e `_celular`); vídeo `docs/videos/altar_eco.mp4` (do
dado no prato do CRIME à porta aberta).

**Para depois.**
- **[motor/enigmista]** O DE NOVO antes da cena (o nicho aberto, ainda apagado) já sai claro, com a moldura (`frame`) avermelhada: é o brilho da cal
  que cresce com o estágio. O aceso se distingue (o ouro, o halo, o nicho morno), mas a gramática pede um apagado mais fosco (marfim, sem brilho).
  Mexe no sistema de inscrição ou na moldura que o enigmista pôs; não mexi.
- O rótulo JULGAR é uma cruz e, de perto, brilha como toda cal no estágio alto: pode lembrar a mira. Se incomodar, o rótulo sai e fica só a figura
  (o achado é a s13; aqui é reforço).
- Para a placa se ler maior a 11 m: subir mais (mexe na placa e no `onPlate`) ou subir mais perto do altar (mexe na sala). Decisão do enigmista;
  pela régua da arte, o pó e a câmera bastam.


## 163. O fim do capítulo 1 duro: o Claustro, a Memória e o Tribunal (`?duro=1`; enigmista, 06/12)

**O pedido (Pedro):** «no capítulo 1, deveríamos deixar bem difícil mesmo as duas ou três últimas salas». As três últimas: O Claustro do Vento (21), A
Memória da Casa (23; a Antecâmara, 22, ensina a mecânica dela) e o Tribunal (24, antes do altar). Pela régua (`docs/DIFICULDADE.md`): os limiares do fim
de capítulo (sorte ≤ 1 em 1000 por tentativa; o testador ideal ≥ 8 vezes o pensar e mais de 3 h), nenhuma dica de mecânica (L2), a recusa (L3); cada
sala com uma ideia nova, a informação espalhada, a última a mais difícil. **Tudo atrás da chave `DURO`** (`?duro=1`, ou `?cap2=1`): sem ela, as três
salas são as publicadas (`tools/verify_recusa.mjs` confere). A planta, as caixas das salas, as portas, os furos, a C6 e a gema, as folhas, os títulos dos
autos, o altar e a linha 1 não mudaram. **Dados:** `src/scene/rooms/duro_cap1.json` (a mesma fonte das salas e dos três verificadores novos).

**A curva das três, cada uma com a sua ideia (todas pedem a ordem dos braseiros, e cada uma derruba uma hipótese da anterior):**
| sala | a ideia (a hipótese que cai) | N · p1 | testador ideal / pensar | I O M Inf F | faixa |
|---|---|---|---|---|---|
| 21 O Claustro do Vento | **queima-se uma verdade**: dois boatos são provados pelas confirmadas e dois se negam, então já há três verdades; a lei (dois) pede tirar UMA, e a do par certo (o hábito «queimo a mentira» não acha nada) | 720 × 32 = 23 040 · 1 em 23 040 | ~27 h (lendo a porta) / 25 min | 2 2 2 1 3 | 3 (10) |
| 23 A Memória da Casa | **o quadro lembra o último fogo**: a Antecâmara ensinou que o quadro vazio mostra UMA frase no escuro; aqui ele mostra a memória do último braseiro aceso (uma por braseiro, com a marca dela); ler as sete custa uma recusa; as do escuro entram na lei | 5040 · 1 em 5040 | ~31 h / 30 min | 3 3 2 3 3 | 4 (14) |
| 24 O Tribunal | **o eco conta e a Casa pede o veredito**: o boato que repete a lei é verdade e é um dos dois (só um boato de braseiro é verdadeiro); a Casa só aceita a ordem com as verdades acesas, e só elas («ACENDER VERDADE»); e uma confirmada só no escuro da recusa, num quadro vazio (O Escuro + a Antecâmara: a soma do capítulo) | 120 × 128 = 15 360 · 1 em 15 360 | ~19 h (lendo a porta e a lei) / 45 min | 3 3 2 2 3 | 4 (13) |

**21 · O Claustro do Vento duro** (`FIRE_VENTO_DURO`, `chapter1b.ts`; `node tools/verify_duro_claustro.mjs`). Seis braseiros: UM a CINCO (o TRÊS é o
GRANDE) e um **PEQUENO sem número** no pátio, à direita da fonte. Confirmadas: «CINCO ANTES GRANDE», «PEQUENO ANTES CINCO» (esquerda), «DOIS ANTES
QUATRO», «QUATRO ANTES TRÊS» (direita). Estandartes (as mesmas gaiolas): «QUATRO ANTES PEQUENO» (fundo à esquerda), «DOIS ANTES UM», «PEQUENO ANTES
QUATRO», «GRANDE DEPOIS DOIS», «PEQUENO ANTES TRÊS». A lei e a porta de sempre. Com a chave, **queimar dois não faz a Casa pendurar tudo de volta**
(era uma resposta, «queimou demais»): queimar é montar, a 6ª ignição é o julgamento e a Casa só aceita a ordem com o único estandarte certo queimado.
Solução: queimar «QUATRO ANTES PEQUENO» pelo vento de sempre (o fogaréu da esquerda da fonte, fagulhas no vento para o fundo); UM, DOIS, QUATRO, PEQUENO,
CINCO, TRÊS. Provado: queimando cada um, 1, 0, 9, 10 e 10 ordens; o certo é VERDADE; nenhum par «diz o mesmo» (o truque da Lei Pequena e do claustro
antigo); todo estandarte se queima sozinho numa janela (o vento não denuncia o certo); os 32 conjuntos de queimados são alcançáveis. **Quem pensa pela
metade:** quem achou o par e os provados e não testou os dois lados do par tem 10 tentativas (1 + 9), ~6 na média: o elo mais fraco, e só para quem fez
quase toda a conta (§91: chutar uma dedução não é só sorte).

**23 · A Memória da Casa dura** (`FIRE_MEMORIA_DURO`, `memoriaDuroExtra`; `node tools/verify_duro_memoria.mjs`). Sete braseiros em roda: UM a CINCO com
número, um GRANDE e um PEQUENO sem número. Anexo A «TRÊS ANTES DOIS» CONFIRMADO; B «DOIS ANTES GRANDE» e «GRANDE ANTES UM» (boatos); C a lei e o quadro.
As memórias (o quadro, no escuro do soquete, com o último braseiro aceso): UM «UM DEPOIS CINCO» C · DOIS «DOIS DEPOIS UM» B · TRÊS «TRÊS DEPOIS CINCO» B ·
QUATRO «QUATRO ANTES PEQUENO» C · CINCO «CINCO ANTES DOIS» B · GRANDE «GRANDE ANTES TRÊS» C · PEQUENO «PEQUENO ANTES GRANDE» C; sem braseiro aceso, o quadro
fica vazio. A memória é a do instante em que o soquete pega; a recusa a apaga com os braseiros. Solução: QUATRO, PEQUENO, GRANDE, TRÊS, CINCO, DOIS, UM.
Provado: as sete memórias necessárias; sem elas, 2520 ordens; a lei só nos boatos à vista (esquecer os do escuro) dá contradição; o quadro como frase fixa
não decide; ler GRANDE como o TRÊS não decide; as memórias todas como verdade, 14. **O custo de ler:** seis memórias numa tentativa, a sétima noutra (uma
recusa: «errar de propósito», como no Escuro, mas para LER o mundo, não o teto). **Quem pensa pela metade:** quem pula a 7ª memória para não gastar a
recusa fica com 9 a 70 ordens (sai mais caro que a recusa que a lê). Pela história: o título dos autos desta sala é MEMÓRIA (`HISTORIA.md` D3, «bate»):
a Casa lembra, e a ideia nasce do nome.

**24 · O Tribunal duro** (`tribunalDuro`, `tribunal.ts`; `node tools/verify_duro_tribunal.mjs`). Os cinco braseiros, o altar, a placa. A lei em cima do
altar ganha a marca («DOIS BOATO IGUAL VERDADE CONFIRMADO»: é preciso para o eco se distinguir dela); o altar acha a lei pela marca (a que não termina em
BOATO). Duas confirmadas: «PEQUENO ANTES GRANDE», talhada, e «UM ANTES GRANDE» **só no escuro**, em cal, num quadro vazio da parede esquerda (aqui o único
escuro é o da recusa: errar de propósito olhando o quadro, a lição de O Escuro com o quadro da Antecâmara); sete boatos que se acendem, em quatro tabletes
(o soquete de O Que a Casa Confirma):
«QUATRO ANTES UM», «CINCO ANTES GRANDE», «UM ANTES PEQUENO», «QUATRO ANTES CINCO», «PEQUENO ANTES QUATRO», **«DOIS BOATO IGUAL VERDADE»** (o eco) e «UM BOATO
IGUAL VERDADE»; junto do altar, «ACENDER VERDADE CONFIRMADO». As frases acendem e apagam à vontade (`lock.judge: 'room'`, como na Ponte de Frases); a 5ª
ignição julga a ordem E o veredito. Solução: acender o eco e «PEQUENO ANTES QUATRO»; DOIS, UM, TRÊS, CINCO, QUATRO; o altar racha e o ritual segue igual.
Provado: toda hipótese errada (qual boato de braseiro é o verdadeiro) fecha num ciclo; quem não conta o eco procura dois boatos de braseiro (14 ordens) e
nunca acende o eco: a Casa recusa sempre, até ele rever a ideia; todo boato falso é necessário. **Quem pensa pela metade:** quem acha a ordem e não
entende «ACENDER VERDADE» tem 21 vereditos para chutar (lendo a lei), cada um com a sala inteira; quem nunca olha o quadro no escuro fica com 3 ordens
(mas a 1ª recusa já é o escuro dele: o quadro é informação atrás de um estado, não um muro).
**Por que a curva fecha no Tribunal:** pela nota, a Memória (14) e o Tribunal (13) ficam na faixa 4 e o Claustro (10) na 3; o Tribunal é o mais longo de
pensar (~45 min: a frase do escuro, o eco, o veredito, os cinco casos que fecham em ciclo) e é a soma: a recusa que LÊ (da Memória), o quadro no escuro (da
Antecâmara e de O Escuro), a lei que conta todo boato (a Memória contou os do escuro; o Tribunal conta o boato sobre a própria lei).

**L2 e L3 nas três:** só sim ou não; nada pisca, nada conta, nenhuma legenda; a recusa leva a sala ao começo (braseiros, estandartes e fogaréus, a memória
do quadro, as frases acesas). O que fica: o ensino dos glifos (o TODOS que enche, BRASEIRO ao acender), a resposta física (o fogo do fogaréu, as fagulhas),
o estado da máquina (o cata-vento), as ajudas de execução.

**A história:** nada mudou do que as salas carregam. O Tribunal continua a lei em cima do altar (com a marca nova), o IGUAL que acende na cena, a linha 1 no
tampo, o Peso e a placa. Nenhuma frase nova fala dela nem do Escrivão; nenhuma empurra um final. As palavras são todas do capítulo 1 (`verify_vocabulario`,
agora também com a lista das três salas duras).

**Testado no navegador, com ações do jogo** (andar com W, mirar, posicionar com G, arremessar pela ação do jogo; no celular emulado, pelos botões POSICIONAR
e ARREMESSAR): em cada sala, o erro (o Claustro na ordem dos números sem queimar; a Memória com os sete na ordem da roda; o Tribunal com a ordem certa e sem
o veredito: os três recusados, com o escuro, a mensagem e a sala no começo) e a solução. Vídeo: `docs/videos/cap1_fim_duro.mp4`.

**Os verificadores:** `tools/verify_duro_claustro.mjs`, `verify_duro_memoria.mjs`, `verify_duro_tribunal.mjs` (Node puro; leem o JSON e conferem o código
da sala); `verify_recusa.mjs` confere também que, sem a chave, as três salas são as publicadas; `verify_vocabulario.mjs` confere as três duras.

**Para o cenógrafo (a arte é mínima):** o PEQUENO sem número do Claustro (hoje um braseiro pequeno no pátio, à direita da fonte; um pedestal sem número que
se leia «sem nome» de propósito); a roda dos sete da Memória (o GRANDE e o PEQUENO sem número; o círculo talhado já existe); no escuro do quadro da
Memória, o dado da mão cobre o lado direito da frase (a marca) quando se olha o quadro de frente: talvez subir o quadro uns centímetros; os quatro tabletes
acendíveis do Tribunal (as tochas automáticas entre eles; a frase do eco, com cinco símbolos, é a mais comprida).
**Para o narrador:** nenhum texto novo em português; as frases são glifos do léxico. Se quiser, a legenda da Memória dura («Três câmaras em volta.»
continua) e uma legenda própria do Tribunal duro; nada de pensamento no puzzle.

**Para decidir (o Pedro):** ver o vídeo e jogar com `?duro=1`; se aprovar, `DURO` vira o padrão no capítulo 1 junto com as leis L2 e L3 (§159), e as
salas antigas (`FIRE_VENTO`, `FIRE_MEMORIA` e o Tribunal de sempre) saem do caminho.

### 163.1 A arte das três salas duras (cenógrafo, 06/12; só com `?duro=1`)

Sem a chave, nada muda (as três salas publicadas usam outro caminho de código; as tochas movidas e tiradas pelo `clearTorches` nelas são as mesmas de
antes, conferido). As soluções, as frases, os braseiros (lugar, tamanho, número), os soquetes, as gaiolas, os fogaréus e o vento ficaram como estavam.
- **«Sem número» se lê de propósito (Claustro e Memória):** o braseiro sem número fica sobre uma **base redonda** de pedra lavrada, em dois degraus
  baixos (`baseSemNome`, `chapter1b.ts`; ~1 m de largura no PEQUENO, 11 cm de altura). Os numerados levam o rótulo talhado na frente do pé; o redondo não
  tem frente, e frente é onde se escreve o nome: lê-se como outra peça, acabada e cuidada, e não como um pedestal que perdeu a placa. A base não sobe o
  braseiro (a cesta continua na altura de sempre), segura o dado (caixas baixas) e não segura o jogador. Nada de moldura vazia, sulco ou marca nela: o
  quadro vazio é a linguagem do escuro (a cal) nestas mesmas salas. A mesma base no GRANDE e no PEQUENO da Memória: a regra se lê igual nas duas salas.
- **A roda dos sete (Memória):** uma luz fria de cima sobre a roda (`kit.light`, sem fonte à vista e sem poça no chão: não é fogo e não promete nada).
  Antes o salão tinha só o ambiente e as tochas quentes dos anexos, e os sete eram vultos escuros; agora o tamanho e os números dos pés se leem da
  entrada, e o círculo talhado aparece. Quando os braseiros acendem, o quente deles manda. A circulação já cabia (1,4 m ou mais entre os braseiros,
  1,9 m entre o GRANDE e a coluna) e não mudou.
- **O quadro do escuro (Memória e Tribunal):** sob medida para a cal (`calFrame`, `cal.ts`, medido nos painéis da própria cal): a moldura antiga tinha
  largura fixa e a frase passava das bordas (1,5 m numa moldura de 1,36 m na Memória; 2,3 m numa de 2,2 m no Tribunal), com a marca fora do sulco
  dela. Agora a frase cabe e a **marca cai no sulco**. E os quadros subiram: a Memória de 2,0 para 2,2 m (o soquete, alvo do Fogo, ficou onde estava), o
  Tribunal de 1,85 para 2,15 m. Na Memória, a tocha do anexo C não fica mais na parede do quadro: o `clearTorches` a empurrava para cima dele (a cal não
  conta como escrita para ele) e a chama ficava a meio metro da memória no escuro; ela foi para a parede do fundo do anexo, ilumina a lei e fica fora da
  vista de quem lê o quadro. Os dois quadros deixam o lugar da cal livre de chama de enfeite (`keepClear`).
  **O dado da mão no celular:** ele ocupa o canto de baixo à direita da tela a partir do meio. Com o quadro mais alto, quem olha reto (ou chega do
  braseiro ou do soquete, olhando para baixo) vê a frase inteira acima do dado. Com a mira centrada na frase: na Memória (a 1,8 m, perto do soquete) a
  marca aparece inteira, colada no canto do dado; no Tribunal, a menos de ~3 m, metade dela ainda fica atrás do dado (antes, ela sumia inteira). Resolver
  de vez é do motor (abaixo).
- **Os tabletes do Tribunal:** com sete boatos, duas confirmadas, o quadro e a ordem, as paredes ficavam coladas (a ordem «ACENDER VERDADE» a 7 cm do
  parágrafo da direita), e as tochas automáticas caíam em cima das frases (a «entre frases soltas» sobre «QUATRO ANTES CINCO»; a «entre parágrafos» da
  esquerda, sobre o quadro) ou eram tiradas e deixavam as brasas delas boiando no ar. Agora as peças se espalham pela parede inteira (18 m), na mesma
  parede, na mesma ordem e com os mesmos vizinhos (`duro_cap1.json`: os parágrafos da esquerda em 14,6 e 6,2, os da direita em 14,9 e 6,6, a confirmada
  em 10,6, o quadro em 10,6; a ordem continua em 2,8, junto do altar), com 0,6 a 1 m entre elas, e o Tribunal duro tem `torches: 'few'` com **cinco
  tochas à mão** (`tribunal.ts`), cada uma num vão entre duas peças, alta (o suporte a 3 m), a 1,6 m ou mais de todo símbolo, da cal e das brasas dos
  soquetes: o ritmo das paredes é frase, tocha, frase. Nenhuma tocha é tirada na sala dura (antes, duas). O parágrafo do eco (5 símbolos, 3,5 m) cabe
  com 1 m até o canto da entrada, e a tocha da entrada desliza para o canto como antes. O tamanho das letras (0,4) e as alturas (1,3 a 2,0 m) não mudaram.
- **Testado no navegador** (PC 1280×720 e celular 844×390 com toque; `?duro=1` e sem chave): o Tribunal resolvido (as duas frases pela prateleira, os cinco
  braseiros na ordem, a pedra do altar racha), a Memória resolvida (os sete na ordem), o PEQUENO do Claustro aceso por cima da base (posicionando e
  arremessando de 3 m), as memórias e a frase do escuro lidas no escuro de verdade. Capturas antes/depois em `docs/videos/duro_arte/`.
- **Para decidir (o Pedro), fora da arte:** (1) **o dado da mão no escuro da Casa:** como no §139.1 (olhando para baixo ele baixa), ele poderia baixar
  um terço enquanto a Casa está no escuro; resolve o quadro centrado no celular nas duas salas duras, mas mexe no motor e vale também para as salas
  publicadas (O Escuro, a Antecâmara, a Memória). (2) **As brasas das tochas tiradas** (`kit.ts`, `tick`): quando o `clearTorches` tira uma tocha de
  enfeite, as cinco brasas dela continuam subindo no lugar, no ar, sem chama (no escuro da Casa elas brilham). Acontece nas salas publicadas também (o
  Tribunal de sempre tem uma); a correção é de uma linha (pular as tochas sem `sprite.parent`), mas muda o que se vê no jogo publicado.

### 163.2 Os textos das três salas duras (narrador, 06/12; só com `?duro=1`)

Sem a chave, nada muda: as três salas publicadas guardam as legendas delas. Com a chave, cada sala dura ganha **uma legenda própria** (o `subtitle` do
spec duro: `FIRE_VENTO_DURO` e `FIRE_MEMORIA_DURO` em `chapter1b.ts`, `tribunalDuroSpec` em `tribunal.ts`). **Nenhum pensamento novo**: um pensamento
ao ver o quadro, a memória ou o escuro da recusa apontaria justamente o que a sala esconde (L2); o silêncio fica. Os glifos, as frases, os puzzles, as
posições e a arte não mudaram.
| sala | publicada (fica) | dura (nova) | por quê |
|---|---|---|---|
| 21 O Claustro do Vento | «O vento leva o fogo.» | «O céu, longe demais.» · «The sky, too far away.» · «El cielo, demasiado lejos.» | a antiga ensina, antes de ele ver, como os estandartes queimam (dica de mecânica); a nova é só o que se sente na única sala sem teto, a Casa que ainda o fecha |
| 23 A Memória da Casa | «Três câmaras em volta.» | «Sete braseiros frios.» · «Seven cold braziers.» · «Siete braseros fríos.» | o meio do salão agora é a roda dos sete; a frase devolve a 1ª legenda do jogo («Uma porta. Um braseiro frio.»): de um para sete. Não fala do quadro, do soquete nem de lembrar (a palavra MEMÓRIA já está no nome) e não diz «roda» (não sugere a ordem da roda) |
| 24 O Tribunal | «Todas as frases falam de alguém.» | «Alguém foi julgado aqui.» · «Someone was judged here.» · «Aquí juzgaron a alguien.» | na sala dura duas frases falam da conta dos boatos, não de alguém: a antiga ficaria falsa, e o «todas» errado apontaria a exceção, o eco. A nova guarda o ALGUÉM (a palavra do boato de origem, `HISTORIA.md` B11; relida depois do cap. 4, ALGUÉM nunca foi julgado: foi trocado por VOCÊ) e não diz o que fazer nem explica o veredito |

**Conferido:** nenhuma das três aponta o quadro, a memória, o eco ou o veredito; nenhuma fala dela nem do Escrivão (força 0 na escada `HISTORIA.md`
E2) e nenhuma empurra um final. As mensagens da recusa e da aceitação são as do motor (as mesmas de todas as salas com L3). Se `DURO` virar o padrão,
as legendas novas substituem as antigas (e a nota de B11 sobre a legenda do Tribunal passa a valer para a nova).

## 164. Os nomes e as legendas que ensinavam: mais abstratos na tela (pedido do Pedro, 06/12; narrador)

**O pedido (Pedro):** «Eu acho que você pode deixar mais abstrato o nome das telas que você achar que vai ensinar.» A régua dele (`docs/DIFICULDADE.md`,
L2): nenhuma dica de mecânica; a única ajuda é o ensino dos glifos. O cartão de entrada de cada sala (nome e legenda) é a 1ª coisa que o jogador lê ali,
e vários diziam a mecânica ou a virada antes de ele ver («O Fogo que Corre», «O vento leva o fogo.», «O que é verdade aguenta.», «O peso segura.»).

**Como:** as CHAVES não mudaram (o nome em português à esquerda de `src/story/roomnames.ts` continua sendo o identificador: planta, salvamentos, gemas,
perguntas, autos, mapa); muda só o `Tx` mostrado, como já era com «O Tribunal dos Boatos» e «A Gaiola». As legendas são o `subtitle` de cada sala
(publicado, `?duro=1` e `?cap2=1`). Nenhum nome de sala está escrito à mão em outro texto de tela (o caderno, o mapa e os salvamentos usam `roomTitle`;
os `where` das folhas dela são notas de autor). Glifos, puzzles, posições e arte não mudaram.

**O critério:** o nome novo é o LUGAR, o que se vê ao entrar (a arquitetura ou um objeto que não é a peça da virada), no tom dos apelidos dela, curto e
lembrável no mapa, sem palavra que antecipe a história. A legenda nova é uma sensação ou um detalhe físico, nunca o que fazer nem como a sala funciona.
Ficam os nomes que só nomeiam o lugar ou o objeto à vista sem dizer o que ele faz (O Poço, A Lousa, O Pano, A Balança, A Sombra, As Gangorras, O Móbile,
A Balança Grande...) e os que a história pede.

### 164.1 Os nomes (antes → depois)
| sala | chave (fica) | na tela: pt · en · es | por quê |
|---|---|---|---|
| 4 | O Fio de Fogo | **O Balcão** · The Balcony · El Balcón | o «fio de fogo» é a mecânica (o fogo corre pelas canaletas); o balcão é o lugar de onde ela olhava o chão (e o segredo já diz «sob o balcão») |
| 6 | A Casa Escreve | **O Relógio** · The Clock · El Reloj | dizia que a lousa que se acende sozinha é a mensagem a seguir; o relógio é o que ela via (uma luz por vez, em laço) e não diz que a lousa é um mapa |
| 7 | A Chama Curta | **O Portão** · The Gate · El Portón | dizia que as chamas acabam; o portão de grade da antecâmara é a 1ª coisa da sala |
| 8 | O Que a Casa Confirma | **A Câmara Dupla** · The Double Chamber · La Cámara Doble | traduzia em português a marca CONFIRMADO, que a sala ensina; o lugar é a sala em duas, separadas pela grade |
| 13 | A Ponte de Madeira | **O Fosso** · The Pit · El Foso | a «ponte de madeira» é exatamente a calha que queima, a virada da sala; entra-se pela boca do fosso |
| 14 | A Ponte de Frases | **A Ponte** · The Bridge · El Puente | dizia que as frases fazem a ponte; com a de Madeira virando O Fosso, «A Ponte» é única no capítulo |
| 17 | O Escuro | **A Alcova** · The Alcove · La Alcoba | o nome mandava esperar o escuro, a virada («errar de propósito»); a sala é pequena e baixa («A Cela» ficou de fora: acordar numa cela foi descartado na abertura, `HISTORIA.md` A6) |
| 20 | O Fogo que Corre | **Os Terraços** · The Terraces · Las Terrazas | dizia a mecânica; as nove plataformas em alturas diferentes |
| 21 | O Claustro do Vento | **O Claustro** · The Cloister · El Claustro | o vento é a mecânica (leva as fagulhas aos estandartes); o claustro é o lugar |
| 23 | A Memória da Casa | **A Encruzilhada** · The Crossroads · La Encrucijada | na sala dura, «a ideia nasce do nome» (§163): o quadro lembra o último fogo; o salão com os três anexos é um cruzamento |
| 28 (c2 s3) | O Contrapeso | **As Rodas** · The Wheels · Las Ruedas | o contrapeso é a virada (o elevador sobe com quem recolhe de dentro); as rodas com catraca são o que se vê |
| 32 (c2 s7) | A Balança Acesa | **A Balança de Areia** · The Sand Scale · La Balanza de Arena | «acesa» dizia que o que se acende cai e pesa; as bacias com areia; a família das balanças dela continua |
| 37 (c2 s12) | A Lacuna | **A Torre** · The Tower · La Torre | apontava a casa lisa que o giz preenche, a virada da 1ª ordem com giz; entra-se no alto e a espiral desce por dentro |
| 40 (c2 s15) | A Balança que Fala | **A Balança dos Cestos** · The Basket Scale · La Balanza de los Cestos | dizia que as frases são a balança dizendo o peso; os cestos fechados são o que se vê |
| 41 (c2 s16) | O Fio Pesado | **O Forno** · The Furnace · El Horno | somava o fogo que corre e o peso, a mecânica; a fuligem até o teto (a legenda fica) |

**Ficaram, de propósito:** **A Lei Pequena** (o erro dela, `HISTORIA.md` D3: os autos dizem UM e ela leu «pequena»; pago pela p6 e pela p17; o nome não
ensina, engana de propósito), **O Tribunal dos Boatos** (decidido), **A Antecâmara Fria** (decidido; «fria» é o lugar), **A Sombra** (a sala pede ler
manchas de LUZ; a sombra é a impressão dela da sala escura e não diz como funciona), **O Pano**, **A Balança**, **A Placa**, **Os Quatro Pratos**,
**A Lousa de Pedra**, **A Lousa de Giz**, **As Gangorras**, **As Pontes Levadiças**, **O Móbile** (o objeto à vista, sem dizer o que ele faz),
**O Ensaio** (comparação dela com a Balança Grande; não diz o método) e os respiros e lugares.

### 164.2 As legendas (antes → depois)
| sala | antes | depois: pt · en · es | por quê |
|---|---|---|---|
| O Balcão (4) | O fogo não fica onde eu o ponho. | **Escuro aqui embaixo.** · Dark down here. · Oscuro aquí abajo. | a antiga explicava a mecânica; entra-se embaixo, com os braseiros frios |
| O Portão (7) | As chamas não duram. | **O fundo, quase no escuro.** · The far end, almost in the dark. · El fondo, casi a oscuras. | a antiga dizia a mecânica; a galeria de 27 m |
| O Pano (10) | Panos sobre a pedra. | **Alta e estreita.** · Tall and narrow. · Alta y estrecha. | a antiga dizia que debaixo do pano há pedra, a virada; a capela de 7 m |
| A Balança (12) | O que pesa igual. | **Uma sala redonda.** · A round room. · Una sala redonda. | a antiga traduzia o IGUAL da porta; a rotunda |
| O Fosso (13) | Madeira sobre o fosso. | **Uma volta inteira até o fundo.** · One full turn down to the bottom. · Una vuelta entera hasta el fondo. | a antiga apontava a madeira; a rampa em espiral |
| A Ponte (14) | O que é verdade aguenta. | **Embaixo, nada.** · Below, nothing. · Abajo, nada. | a antiga era a regra da sala |
| A Sombra (16) | Uma tela de pedra. | **Uma pedra de pé.** · A standing stone. · Una piedra en pie. | «tela» dizia projeção |
| A Alcova (17) | Nada para ler. | **Quente e pequena.** · Hot and small. · Caliente y pequeña. | a antiga mandava procurar a pista em outro lugar; quatro fogos numa sala baixa |
| O Claustro (21) | O vento leva o fogo. | **O céu, longe demais.** · The sky, too far away. · El cielo, demasiado lejos. | a mesma da sala dura (§163.2): a antiga ensinava o vento |
| A Antecâmara Fria (22) | Uma moldura vazia. | **O ar não se mexe.** · The air doesn't move. · El aire no se mueve. | a antiga apontava o quadro onde o escuro escreve; depois do vento do Claustro, o ar parado |
| A Placa (c2 s1) | O peso segura. | **A água pinga aqui.** · Water drips here. · Aquí gotea el agua. | «o peso...» nas três primeiras salas do capítulo era uma aula em série; a viga rachada pinga |
| Os Quatro Pratos (c2 s2) | O peso decide. | **A sala desce no meio.** · The room drops in the middle. · La sala baja por el medio. | idem; as duas metades, a de baixo 2,5 m abaixo |
| As Rodas (c2 s3) | O peso espera. | **Poços abertos no chão.** · Open shafts in the floor. · Pozos abiertos en el suelo. | idem; os poços do píer, da laje e do elevador |
| A Lousa de Pedra (c2 s5) | Pedras por um fio. | **Cheira a ferrugem.** · It smells of rust. · Huele a óxido. | «por um fio» dizia que as pedras vão cair |
| A Torre (c2 s12) | Os ganchos esperam. | **O chão, lá embaixo.** · The floor, far below. · El suelo, allá abajo. | os ganchos «à espera» apontavam o mecanismo; entra-se pela galeria alta (faz par com «A porta, lá no alto.» das Levadiças) |
| A Lousa de Giz (c2 s13) | Uma pedra já desceu. | **Pó branco em tudo.** · White dust on everything. · Polvo blanco en todo. | a antiga apontava o centro afundado, a virada da sala |

**Ficaram:** as que só dão o lugar ou a sensação («Uma porta. Um braseiro frio.», «Nove lampiões.», «Uma luz de cada vez.», «Uma lousa. Uma grade.»,
«A sala sobe.», «Nove plataformas.», «Três câmaras em volta.», «Tudo aqui pende.», «Fuligem até o teto.», as três duras do §163.2...) e **«Iguais por
fora.»** (A Balança dos Cestos): é a releitura plantada do manto do Escrivão (`HISTORIA.md` E3, força 1); os cestos iguais por fora estão à vista, e as
frases é que dizem o peso; a legenda não diz qual nem quanto. Mudá-la é decisão de história.

**A história:** com os nomes novos, quase nenhum apelido do capítulo 1 bate com o título dos autos (de todo, só A Biblioteca; quase, A Lousa e O
Relógio); a tabela `HISTORIA.md` D3 foi posta em dia (a coluna «apelido» continua sendo a chave). Perde-se o «ela acertou» da Memória (MEMÓRIA só se lia
no cap. 3); fica o «não bate» como regra: ela nomeia o lugar, os autos dizem o que a sala é. No cap. 2, A Lacuna, A Balança Acesa e A Balança que Fala
deixam de bater (nota em `src/story/autos.ts`). Nenhum nome ou legenda nova fala dela ou do Escrivão (força 0, `HISTORIA.md` E2) nem empurra um final.
`docs/cap2/textos.md` foi acertado nas salas que tinham tabela.

**Decidido (Pedro, 06/12):** «Iguais por fora.» fica como está («Pode deixar como está, não troca»). «A Lei Pequena» também fica (é o erro plantado dela e não ensina nada).

## 165. A sala 17 do capítulo 2 refeita: O Ensaio, a Casa pesa duas vezes (`?cap2=1`; enigmista, 06/12)

**O pedido.** O Pedro aprovou refazer as salas do capítulo 2 pela régua nova (`docs/DIFICULDADE.md`, a lista da seção 11.2), começando pela s17:
justo e muito difícil, uma ideia nova (sem repetir o tipo de outra sala), a informação nem toda à vista, a sorte ínfima e testar à força muito mais
caro que pensar (os limiares de fim de capítulo: 1 em 1000, 8 vezes o pensar e mais de 3 h), nenhuma dica de mecânica, o erro resetando a sala
pela L3; manter a planta, a grade (a vista da s18), o segredo da p27 e o que a s18 espera dela. Sem vídeo (pedido do Pedro): a solução vai por
texto. A régua inteira da sala: `DIFICULDADE.md` §15. A solução: `PUZZLES.md`, Sala 42.

**A ideia: a Casa pesa duas vezes.** Na tábua da porta, duas linhas: «PENA E DADO IGUAL CRIME CONFIRMADO» e «PENA IGUAL CRIME E DADO CONFIRMADO».
Cada pouso do dado de Peso num prato é uma pesagem: a Casa anota a linha daquele lado (o soquete dela acende: é o estado da máquina, não diz se
assentou; pesar de novo a mesma linha troca a anotação). Com as duas anotadas, ela julga as duas juntas: sim ou não. Entre as pesagens o dado muda de
prato, e as queimas não se desfazem: a 2ª carrega tudo o que se queimou para a 1ª. Por isso a 1ª pesagem tem de ser escolhida pela 2ª (cada linha
sozinha assenta de 9 jeitos; só um par encaixa), e a ordem é a de BAIXO para cima (de cima para baixo não há resposta). A máquina é a do ensaio da
s18: três cestos em V entre os dois pratos (a perna queimada manda o cesto para o OUTRO prato) e três coisas nos braços (já pesam; queimadas, saem).
O peso do QUATRO só se lê no FUNDO dele: pendurado, olha para o chão; queimado, cai e capota, e o fundo fica para cima; na resposta ele fica pendurado
nas duas pesagens, então ler custa uma tentativa (a recusa o pendura de novo; o que se leu fica). O nome da sala casa com a ideia: a 1ª pesagem é o
ensaio, e o ensaio conta.

**Por que não a proposta da seção 11.2** (quatro cestos e a viga da PENA com dois pratos): a s17 seria a s18 menor, com a mesma ideia (duas condições
ao mesmo tempo em duas vigas). Aqui a 2ª condição vem do tempo, na mesma balança. A s18 fica com nota 13 (a lisa verdadeira e a viga dupla seguem
novas lá; o V e o braço passam a ser ensaiados na s17: o par Memória→Tribunal do §91, no capítulo 2). A ideia da seção 11.2 para a s15 («uma
confirmada no fundo de um cesto») veio para a s17; a s15 precisa de outra quando for refeita.

**A régua (`tools/verify_c2_ensaio.mjs`, OK; lê o bloco SALA da sala):** os pesos saem das frases (UM 2, DOIS 8, TRÊS 1, QUATRO 9, CRIME 4), toda frase
é necessária (a do fundo também); uma resposta só entre 6750 tentativas (2 ordens × 5 por V × 3 por coisa de braço; 1 em 6750); ao acaso ~61 h; o
melhor testador que não lê ~58 h (a certa por volta da 3225ª de 3537 possíveis); pensar ~35 min. Armadilhas: de cima para baixo, nenhuma resposta;
«o ensaio não conta», 246 tentativas (a Casa recusa todas menos uma); o braço não pesaria, nenhuma assenta; o número como peso, 40 assentam, nenhuma é
a resposta; o número antes da coisa lido como nome, contradição ou nada garantido. O elo mais fraco: fazer tudo e não ler o fundo, ~37 tentativas
(~40 min). I 3, O 3, M 2, Inf 2, F 3: nota 13, faixa 4.

**A sala no jogo** (`src/scene/rooms/c2ensaio.ts`; a planta, a caixa, as portas, a galeria, a escada, a grade e o vão em derrame, a p27, o desvio, o
nicho e a arte do §157.5 não mudaram):
- **A máquina** é da sala: `makeMovel` com uma viga (os pratos C e P, 2,2 × 2,1 m); o CRIME preso no C com a laje da frase; os três V com o código do
  V da s18 (os ganchos a 5 m, em barras de ferro de parede a parede, a 5,12 m; cada V num plano só dele, z -11,3, -11,82 e -10,7, longe do plano da
  viga); os braços com a mão de ferro (no da PENA, em T, com dois ganchos); o QUATRO com o pivô no meio, o fundo numa laje que gira com ele e as
  inscrições do fundo fora da leitura enquanto ele pende (`hidden`). A mira de Fogo e o arco livre são os da s18 (ajuda de execução).
- **O que saiu:** a máquina da s15 (`makeCestos`), «ACENDER DOIS», os boatos e a lei, a trave atrás da balança. **Mudou de lugar:** os rótulos CRIME e
  PENA (para fora do que cai dos braços); a moldura ficou com uma coluna (três confirmadas); a tábua da porta ficou mais larga (as duas linhas e os
  dois soquetes), e o lampião da roldana e as mísulas acompanham o meio dela.
- **O contrato do motor:** `recomecar()` (as pernas, as cordas, os cestos, o QUATRO de pé, as anotações, a balança travada; a p27 fica), `estado()`,
  `ctx.recusa` no erro, o dado volta para a mão.
- **Os verificadores:** `verify_c2_ensaio` (novo; leva as provas da grade, da planta e da p27 que estavam no `verify_c2_cestos`); `verify_c2_cestos`
  sem a s17 (a s15 e o rascunho da s18 como estavam); `verify_c2_vocabulario` com a s17 nova (exige DADO: rótulo dos Banhos Secos, fala do Poço);
  `verify_c2_balanca_grande` lê da s17 só a caixa e a grade (não mudaram).

**Testado no navegador, com ações do jogo** (a mira e o arremesso de Fogo nas pernas e cordas, o posicionar do dado de Peso, o recolher pela tecla E e
pelo botão RECOLHER), no PC (1280 × 720) e no celular emulado (844 × 390, toque, ARREMESSAR/POSICIONAR/RECOLHER), sem erro de página: o QUATRO cai,
capota e o fundo é lido (vai para o caderno); a 1ª pesagem só acende o soquete; a 2ª errada traz o escuro e «A Casa recusou · Tudo voltou ao
lugar.», com a sala inteira no estado do começo e o dado na mão; a solução (TRÊS para o CRIME e o PEQUENO; o dado no CRIME; UM para a PENA, DOIS para o
CRIME e a GRANDE; o dado na PENA) é aceita e a porta abre. A leitura do fundo, do QUATRO capotado a 1 m: 23 px no PC, 12 no celular (de 0,6 m, ~16).

**Para os outros.**
- **[cenógrafo]** a arte da máquina nova (o funcional legível está aqui): as barras de ferro dos ganchos de parede a parede e os ganchos; as mãos de
  ferro dos braços; os pratos maiores; o **contraste do fundo do QUATRO** (a laje do fundo e a cal: de 1 m no celular ainda é pequeno), sem luz sem
  causa; a moldura de uma coluna (saiu o filete entre a lei e as frases e o que separava as colunas); a tábua mais larga com os dois soquetes; o
  lugar novo dos rótulos; conferir que nada da arte do §157.5 tapa a vista da tábua de quem pesa (a 12° do olhar, de cada prato).
- **[narrador]** as duas linhas da porta («PENA E DADO IGUAL CRIME CONFIRMADO» / «PENA IGUAL CRIME E DADO CONFIRMADO») e a frase do fundo do QUATRO
  («QUATRO IGUAL DOIS E TRÊS CONFIRMADO»): só palavras ensinadas; conferir a leitura da história (o DADO, que é o Boato, B7, pesando num prato e no
  outro: a minha leitura é força 0 para o Escrivão e nenhum final empurrado). As frases da moldura e do CRIME são de peso (sem história). Nenhum
  pensamento nem fala novos; o título dos autos (ANTES) e a legenda ficam, e agora batem com a ideia (a 1ª pesagem é o «antes»).

### 165.1 O Ensaio refeito: a arte da máquina nova (cenógrafo, 06/12)

**O pedido.** Vestir a máquina do §165 sem mudar o puzzle: as barras dos ganchos, as mãos de ferro, os pratos maiores, a tábua larga com os dois
soquetes, a moldura de uma coluna, o lugar novo dos rótulos e, antes de tudo, **o fundo do QUATRO**, que de 1 m no celular dava ~12 px e não se lia.
Sem luz sem causa e sem mudar o tamanho do cesto (um cesto maior diria que pesa mais); a arte do §157.5 e a vista da s18 pela grade ficam.
**Nada do puzzle mudou:** pesos, frases, cestos (tamanho, ganchos, pernas, lugares nos pratos), o ponto das cordas (`braceTop`), as caixas dos pratos,
a mira, os tempos, a p27, o desvio, a grade. Tudo em `rooms/c2ensaio.ts`, marcado «(a arte, §165.1)».

- **O fundo do QUATRO (o que mais pesava).** O que se via de 1 m era um borrão: a laje era a pedra escura de grão miúdo e claro (`plaqueMat`, 16 px
  com pixel duro: cada grão do tamanho do fio de cal do glifo), e a luz do dado na mão (a PointLight do dado, a ~1,4 m) a deixava meio clara. No pixel,
  o que se lê de um glifo talhado é o fio de cal (o sulco escuro em volta tem meio pixel e some); testei a laje clara (o sulco escuro ficaria como
  traço) e não: o sulco some do mesmo jeito e a laje clara estoura com a luz do dado. O que resolve: **ardósia escura e lisa** (`fundoMat`, um
  manchado largo e macio, sem grão), **rente ao fundo e do tamanho dele inteiro** (antes ficava 2 cm fora do fundo e ocupava 90 %), com um **friso de
  ferro** em volta, a cal **menos lascada** (`age` 0,12 → 0,08) e o **glifo 25 % maior no mesmo fundo**: `SALA.fundo.size` 0,08 → 0,10 com as três
  linhas mais juntas (`SALA.fundo.passo`, 1,22 do glifo; era 1,55 fixo; o centro de leitura de cada linha acompanha). `verify_c2_ensaio`: de 1 m,
  **29 px no PC e 15 no celular** (eram 23 e 12); na tela, as seis palavras se leem a 1 m no celular (antes nenhuma). A linha de perto (TRÊS e
  CONFIRMADO) pega mais da luz do dado e brilha mais que as outras: é a luz da mão, igual em toda escrita de perto.
- **As barras dos ganchos** (12 m de ferro não se seguram só nas pontas): a borda clara em cima (a da viga da balança: de baixo, lê como ferro e não
  como um risco no teto); nas paredes, a chapa chumbada com dois cravos e um **coxim** de pedra embaixo das três (com caixa); e quatro **pendurais**
  (x -4, -0,85, 1,65 e 4,5): duas chapas descem pelas faces da viga de pedra, aparafusadas nela, até uma travessa deitada sobre as três barras. Os dois
  do meio caem bem em cima dos ganchos do UM e do TRÊS (o gancho pende de onde a viga segura). Tudo acima de 5 m, longe dos arremessos e da linha do
  olho até a tábua.
- **As mãos de ferro:** retas e na altura da viga, liam como a viga mais comprida. Agora são **forjadas**: o braço afina do pé para a ponta, sai de uma
  braçadeira no nó das correntes, e embaixo tem uma **mão-francesa curva** (um quarto de arco, de uma haste que desce 0,55 m do nó até 60 % do braço),
  com uma voluta em cada ponta; na ponta, o gancho de cada coisa (olhal e curva aberta), e no da PENA a travessa em T com as pontas grossas.
- **Os pratos maiores:** uma saia de ferro por baixo da borda (espessura de bandeja forjada, não de folha) e, nos quatro cantos, uma cantoneira com a
  argola onde a corrente prende. Nada em cima do lugar dos cestos, do CRIME e do dado; visual só (a caixa é a do motor).
- **A tábua larga:** uma **laje inteira** (`M.mono`, sem as juntas da cantaria atrás dos glifos) com um **filete** talhado entre as duas linhas (cada
  linha e o soquete dela num registro só) e um **aro de ferro** em cada soquete (apagado, lê como soquete e não como um quadrado escuro). Efeito de
  longe: de onde se pesa (1,6 m na frente de cada prato, a 12 m) a tábua agora aparece no quadro, atrás das correntes; antes sumia na parede.
  Conferido que nada da arte do §157.5 tapa a vista dela de cada prato (o lampião fica acima, as barras e os pendurais acima de 5 m).
- **A moldura de uma coluna:** encolheu de 5,9 para 3,3 m (`SALA.moldura.z0/z1` -9,15 / -12,45, o centro e as linhas no mesmo lugar), ganhou as
  **ombreiras** dos lados e o fundo virou laje inteira (`M.mono`). A lanterna do nicho continua no meio dela.
- **Os rótulos CRIME e PENA** (no lugar novo, que é do enigmista): a sombra de contato e o pé úmido (a sala é molhada). Sem plinto (seria um degrau
  de 5 cm sem caixa).
- **Desempenho** (celular emulado, `renderer.info`, as mesmas quatro vistas, antes → depois): entrada 455 → 465 chamadas (93 → 95 mil triângulos),
  balança 309 → 319, alto 248 → 255, volta 600 → 608; sombra e luzes as mesmas (nenhuma luz nova).
- **Testes:** `tsc`, `npm run build`, `npm run verificar` (tudo certo), `verify_c2_ensaio` (OK), `verify_c2_cestos` e `verify_c2_balanca_grande` (OK),
  `verify_colisao` (todas as salas; o Ensaio sem buraco). No navegador, PC 1280 × 720 e celular 844 × 390 com toque, sem erro de página, com ações de
  jogo (o teste do enigmista: o Fogo arremessado nas cordas, o Peso posicionado, o recolher): o QUATRO cai e capota e as quatro linhas do fundo vão
  para o caderno; a 1ª pesagem só anota, a 2ª errada traz a recusa e a sala volta inteira; a solução é aceita e a porta abre. Capturas:
  `docs/videos/c2s17_maq_fundo_celular.png` (o fundo a 1 m no celular, antes e depois, ampliado) e `c2s17_maq_balanca.png` (a máquina de frente, PC).
- **Para os outros.** **[motor]** com o dado na mão, olhando o fundo de mais de 1,1 m, o **fantasma do dado** (a marca de onde ele pousaria) cai em
  cima da laje e tapa a frase (de 1 m ou menos ele não aparece). Não é da sala: vale para toda escrita deitada ao alcance do arremesso; uma saída
  seria o fantasma não aparecer sobre uma inscrição que se está lendo. Não mexi. **[enigmista]** `SALA.fundo.size` e o `passo` são de leitura (o
  verificador já mede: 15 px no celular); se preferir outro passo, a laje tem folga até ~0,105.


**O que se conferiu** (só história e língua; nenhum glifo, puzzle ou tempo mudou):
- **As duas linhas da porta**, «PENA E DADO IGUAL CRIME CONFIRMADO» e «PENA IGUAL CRIME E DADO CONFIRMADO»: 6 símbolos, nenhuma palavra nova
  (`verify_vocabulario` e `verify_c2_vocabulario` OK), na forma das equações do capítulo 2 e na marca de toda porta depois da sala 8. **Escrivão,
  força 0:** nada nelas é dela nem do Escrivão; que o dado era dela (B7) é invisível até a nota, e uma frase de peso com DADO não o mostra. **Nenhum
  final empurrado:** as duas linhas são simétricas (o dado num prato, depois no outro), então nenhuma diz onde o boato «pousa»; o CONFIRMADO é o
  de toda porta (o mesmo da s15 e da s18), não uma escolha. **Um ganho:** no altar da s18 o jogador lê «PENA IGUAL CRIME BOATO» logo depois de
  ter cumprido «PENA IGUAL CRIME E DADO»; o DADO no lugar onde a linha 2 tem BOATO rima com o que ele já sabe (a parte A: o dado é o Boato, a 1ª
  fala). É parte A, não segredo: não entra na tabela E3.
- **O fundo do QUATRO**, «QUATRO IGUAL DOIS E TRÊS CONFIRMADO»: frase de peso, sem história. DOIS e TRÊS sozinhos são nomes (a lição da s15:
  o número antes da coisa é quantidade; sozinho, nome); o «2 + 3» é a armadilha que o enigmista já mede. Força 0.
- **A moldura e o CRIME**: de peso, sem história. «UM E TRÊS IGUAL TRÊS PEQUENO CONFIRMADO» tem 7 símbolos (o excesso já aceito na Lacuna e na
  s17 antiga) e põe o TRÊS nome e o TRÊS quantidade na mesma frase: é a lição cobrada, fica. O CRIME pesa outra coisa aqui e na s18: a mesma
  dúvida da p27 («Se eu soubesse o que fiz, saberia quanto falta.»), sem texto.
- **O título dos autos, ANTES:** fica. Agora a ordem importa (a 1ª pesagem é a de baixo), e por isso se conferiu de novo: ANTES não diz qual
  linha vem antes, nem corda, nem prato; que há duas pesagens a tábua já mostra; quem lê ANTES como «a de cima primeiro» cai na armadilha de
  quem não leu. Não é dica de mecânica (CLAUDE.md). Bate com o nome (a 1ª pesagem é o ensaio, e conta). Força 0 na E2, como no §157.
- **A legenda**, «Ar frio, lá do fundo.»: fica. Não fala da máquina (nem da velha nem da nova): o clima e o fundo. Abstrata, força 0.
- **A p27** («Se eu soubesse o que fiz, saberia quanto falta. / Nem a pedra sabe. Ela também pergunta.»): o desvio, a lisa e o nicho não
  mudaram; nada nela falava da máquina antiga. Fica. 7 / 8 / 7 linhas.
- **Sem pensamento e sem fala do dado**, como antes, e com mais razão: uma frase sobre as duas pesagens seria a dica da ordem.

**O que estava falso e se corrigiu:** o comentário do ANTES em `src/story/autos.ts` («queimar UM e QUATRO não pede ordem», da s17 antiga) e, em
`docs/cap2/textos.md` («O Ensaio»), o erro «A balança pendeu.» (hoje é a recusa comum, `src/story/recusa.ts`), com uma nota de que as linhas
sobre boatos e lei ali são da versão antiga. Nenhum texto de tela falava da s17 antiga (makeCestos, «ACENDER DOIS», boatos, lei, trave).

**Para os outros.** **[enigmista]** o comentário da s17 em `src/scene/engine/constants.ts` (a linha do `buildC2Ensaio`) ainda descreve a máquina
antiga (boatos, a lei, «o dado vai no CRIME»); é comentário de código, fica com você.

## 166. A sala 15 do capítulo 2 refeita: as cordas cruzadas (`?cap2=1`; enigmista, 06/12)

**O pedido.** Continuar a fila de refazer as salas do capítulo 2 pela régua (`docs/DIFICULDADE.md` §11.2): depois da s17 (§165), a s15 («A Balança dos
Cestos» na tela; a chave `A Balança que Fala`). A ideia que a régua reservava para ela («uma confirmada no fundo de um cesto») foi para a s17 (§15.3):
a s15 precisava de OUTRA informação escondida e de uma ideia que não repetisse a s17 (as duas pesagens, o V, o braço, o fundo) nem a s18 (a viga dupla,
a lisa que é o boato verdadeiro) nem outra sala do capítulo. Manter a planta, a caixa, as portas, a borda alta, o Escrivão e o título, o segredo da gema
`esc` e a legenda «Iguais por fora.» (§164). Justo e muito difícil; sorte ≤ 1/1000 e o testador ≥ 5 vezes o pensar; nenhuma dica de mecânica; o erro
reseta a sala (L3); só palavras ensinadas; Fogo e Peso juntos. Sem vídeo: a solução vai por texto. A régua inteira: `DIFICULDADE.md` §16. A solução:
`PUZZLES.md`, Sala 40.

**A ideia: a altura é a frase que falta.** Por cima da balança, seis arcos de ferro aninhados; cada um é o caminho de uma corda que passa por duas roldanas
e desce por duas bocas, uma em cima de cada prato, com uma coisa em cada ponta (um cesto fechado, UM a CINCO, ou uma pedra, GRANDE ou PEQUENO). A regra é
a da roda (s3, s8, s9 e o segredo daqui, à vista no canto da entrada): o mais pesado desce até o nó, o mais leve sobe e fica RECOLHIDO na boca, IGUAL fica
no meio. Então as alturas dizem o que as paredes não dizem: o CINCO não aparece em frase nenhuma (a corda dele com uma GRANDE está nivelada: pesa 2), e
o TRÊS só se lê na roda; é ele que destrava a conta das frases. E a roda muda o que o Fogo faz: o recolhido não tem corda à vista e não se queima (nem de
cima da borda: acima das bocas a corda corre dentro do ferro); ele só desce depois que o par dele cai, e o par cai no OUTRO prato. A legenda continua
verdade, agora com a máquina: por fora, iguais; quem diz o de dentro é a roda.

**Por que não repete.** A s17 esconde a informação atrás de uma tentativa (o fundo do QUATRO só se lê caído: ler custa uma recusa); aqui nada custa ler: a
informação está à vista desde a entrada, mas não está ESCRITA (é preciso entender a roda para ver que ela está lá; a forma que o jogo já ensinou: §L0). A
s17 e a s18 decidem para que prato vai cada cesto pela perna do V; aqui cada coisa tem um prato só, e o que se decide é o que cai e o que fica, com a
amarra da corda (pôr o leve num prato custa o par no outro). Não há segunda viga, nem duas pesagens, nem boato, nem lei, nem giz.

**A régua (`tools/verify_c2_cestos.mjs`, reescrito; LÊ o bloco SALA da sala):** os pesos saem das quatro frases e das três cordas niveladas (seis
igualdades independentes: a unicidade não depende de teto de peso): UM 2, DOIS 6, TRÊS 2, QUATRO 3, CINCO 2, CRIME 12. Uma resposta só entre 3456 tentativas
(1 em 3456): a GRANDE da 1ª, a da 3ª e a da 6ª, o QUATRO e o CINCO na PENA, o PEQUENO da 3ª no CRIME, o dado na PENA (13 a 13). Toda frase é necessária, e
as alturas (a ordem e o nível) também. O testador ideal (vê as alturas e as pedras, não lê) acha a certa por volta da 2211ª (~31 h a ~50 s a montagem);
ao acaso ~24 h; pensar ~20 min (92 vezes). Quem pensa pela metade: o elo mais fraco é não ler «TRÊS E DOIS IGUAL QUATRO GRANDE» (~138 tentativas, ~1 h 55
min); ignorar as alturas deixa ~1863. As armadilhas fecham (a roda ao contrário, o número como peso, o número antes da coisa como nome, o nome como
número, o dado que não pesaria, o leve que cairia sozinho, as pedras só como contrapeso). I 3, O 2, M 2, Inf 2, F 3: nota 12, faixa 3 (no alto).
**Como se chegou aos números:** uma busca (script do enigmista, fora do repositório) pelo molde «duas cordas só de pedras, que ensinam a roda dentro da sala
(GRANDE com GRANDE no meio; GRANDE embaixo do PEQUENO), e quatro cordas com os cinco cestos», pedindo resposta única com pesos únicos, um «os dois» e um «só o
de baixo» na resposta, toda pista necessária, as armadilhas fechadas e o testador longe; e depois, com a máquina fixa, uma segunda busca só das frases,
pelo pior caso de quem pensa pela metade (o 1º conjunto deixava quem ignora as alturas em ~29 tentativas; o escolhido, ~1863).

**A sala no jogo** (`src/scene/rooms/c2cestos.ts`; a planta, a caixa, as portas, a galeria, a escada, a borda alta, o arco, o Escrivão, o título, o pó de
giz, o segredo, as tochas, os lampiões e a arte do §142.6 não mudaram):
- **A máquina** é da sala (saiu o `makeCestos`): `makeMovel` com uma viga só (braço 2,3 m, pratos de 3,2 × 1,4 m) e a opção nova **`estribo`** em
  `pesoMovel.ts` (só esta sala a usa; sem ela, as outras não mudam): o prato pende de duas barras e uma haste, com as quatro correntes retas nos cantos,
  e o meio do prato fica livre para o que cai das bocas. O CRIME na frente do prato C, à esquerda; o lugar do dado na frente, no meio; a fileira das seis
  coisas em cada prato, atrás (35 cm atrás do plano da viga: as bocas e os arcos não encostam no eixo, na corrente do teto nem na cartela do IGUAL).
- **As cordas:** cada coisa pende de uma corda até a boca (a régua de ferro com as seis bocas, presa no teto por tirantes atrás); de cada boca sobe um tubo
  até o arco dela, com as roldanas nas quinas. As alturas do anel: embaixo 1,90 m, no meio 2,70, recolhida 3,50 (a boca a 3,55). Cortada uma ponta, a outra
  desce até o nó (1,1 s) e fica à vista. A mira de Fogo e o arco livre são os da s17 e da s18 (ajuda de execução); o toque no corpo da coisa também pega
  a corda (com a margem do raio inteiro do dado: sem isso, o dado que batia na face da coisa do meio voltava sem queimar).
- **O que saiu:** «ACENDER DOIS» e os soquetes, a lisa da moldura (a sala não usa giz), a trave atrás da balança, o cesto vazio. **Mudou de lugar:** os
  rótulos CRIME e PENA (para fora dos pratos maiores); a tábua da porta tem uma linha só.
- **O contrato do motor:** `recomecar()` (as cordas, cada coisa no lugar que a roda dá, a balança travada; o segredo e o Escrivão ficam), `estado()`,
  `ctx.recusa` no erro, o dado volta para a mão. O dado de Peso só fica num prato (ou no cesto aberto do segredo): em cima de uma coisa pendurada ele
  volta para a mão, e a roda nunca sente o dado (sem isso, uma corda IGUAL com o dado em cima desceria e ficaria, uma regra a mais sem uso).
- **Os verificadores:** `verify_c2_cestos` reescrito para a s15 nova (saíram o rascunho velho da s18 e a escada antiga dos cestos, que já tinham
  verificador próprio ou não existem mais); `verify_c2_vocabulario` com a s15 nova (sem ACENDER; o CINCO só como rótulo).

**Testado no navegador, com ações do jogo** (o Fogo arremessado nas cordas com a mira, o dado de Peso posicionado no prato), no PC (1280 × 720) e no
celular emulado (844 × 390, toque nos botões ARREMESSAR e POSICIONAR), sem erro de página: o erro (as cinco que vão para a PENA sem pagar nada, sem o
PEQUENO, e o dado na PENA: 13 contra 12) traz o escuro, «A Casa recusou · Tudo voltou ao lugar.», a sala no estado do começo e o dado na mão; a solução
(a GRANDE da 1ª, a da 3ª, depois o PEQUENO que desceu, o QUATRO, o CINCO, a GRANDE da 6ª; o dado na PENA) é aceita e a porta abre. `verify_colisao --sala
40` (e `--resolvidas`): zero buracos.

**Para os outros.**
- **[cenógrafo]** a arte da máquina nova (o funcional legível está aqui): os seis arcos, as roldanas, os tubos e a régua das bocas (de ferraria, como as
  barras da s17), o estribo dos pratos; **a luz das coisas penduradas** (da galeria se leem as três alturas, mas no escuro: as plaquetas dos nomes e os
  rótulos das pedras precisam de luz com causa, sem luz em cima de uma só); o lugar dos lampiões dos pratos (a máquina ficou mais larga); a tábua da porta
  com uma linha; conferir que nada da arte tapa a vista das alturas de quem chega pela galeria nem o arco do arremesso até as cordas do meio (que só se
  queimam de pé rente ao prato).
- **[narrador]** as quatro frases («CRIME IGUAL DOIS E DOIS», «QUATRO IGUAL PEQUENO E UM», «DOIS E UM IGUAL QUATRO GRANDE», «TRÊS E DOIS IGUAL QUATRO GRANDE»,
  todas CONFIRMADO): só palavras ensinadas, frases de peso, sem história; conferir a força da legenda «Iguais por fora.» com a máquina nova (a minha leitura:
  continua força 1, HISTORIA.md E3: a roda diz o de dentro de cestos, não aponta ninguém; nada dela junto do Escrivão além do que já havia) e o título dos
  autos (DIZER: a balança que fala agora fala pela roda; fica, a meu ver). Nenhum pensamento nem fala novos (uma frase sobre a roda seria a dica).

### 166.1 As cordas cruzadas: a arte da máquina nova (cenógrafo, 06/12)

**O pedido.** Vestir a máquina do §166 sem mudar o puzzle: os arcos, as roldanas, os canos e as bocas, a régua, o estribo; a luz nas coisas penduradas
(da galeria as três alturas se liam, mas no escuro, no PC e no celular); os lampiões dos pratos (a máquina ficou mais larga); a tábua da porta de uma
linha; a arte do §142.6 fica. **Nada do puzzle mudou:** o bloco `SALA` inteiro (alturas, pesos, frases, fileira, arcos, `expo`), o que queima, a mira,
as caixas da régua e das bocas (as mesmas medidas), o tamanho e o lugar de cada coisa pendurada, o estribo (as barras, a haste e as correntes de antes).
Tudo em `rooms/c2cestos.ts` (marcado «(a arte, §166.1)») e no ramo `estribo` de `pesoMovel.ts` (só a s15 o usa).

- **As pedras são as CLARAS do segredo** (`paleStone`: a mesma do GRANDE e do PEQUENO presos na laje e do GRANDE do cesto aberto; o mesmo peso, a mesma
  pedra). Era o que mais faltava da galeria: a pedra lavrada tinha o tom da parede de trás e o cesto de ferro, o da sombra; agora a pedra clara salta e o
  cesto lê como cesto (escuro, com a tampa e as cintas claras), e a altura de cada coisa se lê contra a régua. O rótulo foi para uma **plaqueta da pedra
  escura dos cestos** (a cal na pedra clara sumia de perto); glifo, tamanho e lugar iguais. Os cestos não mudaram (`pesoCestos.ts` é da s17 e da s18).
- **Os lampiões dos pratos foram para cima dos rótulos** (x -3,95 e 5,15, na viga dos lampiões, a chama a 3,7 m; eram -2,8 e 4,0, agora por cima das
  fileiras), 22/26 → 40, alcance 8,5; a luz fria de cima (`fill`) 6 → 9. **Por que por fora, e não um lampião em cima de cada fileira** (testado): da
  galeria, todo lampião pendurado NA FRENTE da máquina cai em cima de uma coisa recolhida (abaixo da altura do olho, 4,6 m) ou dos arcos (acima dela), e
  a corrente dele vira mais um traço vertical entre os canos (quem segue a corda de um arco se perde). Por fora, só a ponta esquerda da galeria o vê
  passar na frente da corda do TRÊS. Os dois ficam fora de todo arco de arremesso (atrás de quem arremessa rente ao prato; acima do arco de quem
  arremessa de longe nas de baixo). Ressalva honesta: a luz é mais forte nas pontas de fora das fileiras que nas do meio (cerca de 4 para 1); com a
  pedra clara e a luz de cima, as do meio ainda se leem, mas uma luz por igual pediria um lampião na frente da máquina, que tapa (acima).
- **A ferraria** (nenhuma medida do puzzle; a régua e as bocas com as caixas de antes): a **régua** é uma barra forjada (o corpo escuro, a borda clara em
  cima, as chapas dos cravos na frente, os cabeços nas pontas, a mão que a prende a cada tirante e a chapa do tirante no teto); cada **boca** é um funil
  de ferro com a **goela escura** embaixo (de baixo se vê o furo por onde a corda some, a regra do recolhido); o **cano** tem anéis (lê como cano, não
  como vara); a **roldana** ficou tangente ao cano, do lado de dentro (a corda sobe pelo cano, dá a volta por cima da roda e corre pelo arco), com o
  cubo e o esquadro atrás; o **arco** é um perfil escuro com a borda clara em cima, de uma roda à outra. Nada novo cruza um arco nem fica na frente de
  uma corda (pendurais ligando os arcos, como na s17, ficaram de fora por isso: cruzariam os arcos e leriam como canos).
- **O estribo** (`pesoMovel.ts`, só no ramo `estribo`): o olhal onde cada corrente prende na barra, a cantoneira onde ela prende na bandeja, as luvas
  onde a barra do meio encontra as outras, a cruzeta e o anel da haste. Nada entra no meio do prato.
- **A tábua da porta, de uma linha:** a laje encolheu para a linha (2,5 → 2,2 m) e ficou **centrada nela** (estava deslocada para a direita, onde ficavam
  os soquetes antigos), virou laje inteira (`M.mono`, sem as juntas da cantaria atrás dos glifos, como a da s17) com capa e peitoril acompanhando e
  quatro grampos de ferro; o lampião do braço foi para o meio dela (a chama a 2,3 m da frase, acima). Apagada, a frase continua marfim.
- **Desempenho:** nenhuma luz nova (as mesmas, só mudaram de lugar e força); a ferraria entra nas duas malhas de ferro que já havia; +1 desenho (a goela)
  e +7 (a plaqueta de cada pedra, que anda com ela). Não medi com `verify_desempenho`.
- **Testes:** `tsc`, `npm run verificar` (tudo certo), `verify_c2_cestos` OK (e `verify_c2_ensaio`, `verify_c2_balanca_grande` e `verify_c2_movel`,
  que usam `pesoMovel.ts`), `verify_colisao --sala 40 --resolvidas`. No navegador, PC 1280 × 720 e celular 844 × 390 com toque, sem erro de página:
  **arremessos de Fogo de verdade nas nove cordas à vista** (as seis do meio de pé rente ao prato; o GRANDE da 5ª e o TRÊS do lado do CRIME, um passo
  de lado, porque bem na frente deles o próprio CRIME fica no arco: já era assim), as três de baixo também de 2,6 m, e **a solução inteira** com
  arremessos e o dado de Peso posto na PENA: aceita, a porta abre (nos dois). Capturas (só no scratchpad, não no repositório).
- **Para os outros.** **[enigmista]** o TRÊS e o GRANDE da 5ª, do lado do CRIME, não se queimam de pé bem na frente deles (o cesto do CRIME fica no arco
  do arremesso); um passo de lado, sim (conferido). Não é da arte e já era assim; se a régua de alcance pedir «de qualquer lugar rente ao prato», fica
  com você.

### 166.2. A s15 nova, conferida pelo narrador (06/12)

Sem mexer no puzzle nem pôr texto novo na sala (nenhum pensamento, nenhuma fala: qualquer frase sobre a roda seria a dica).
- **As frases passam.** «CRIME IGUAL DOIS E DOIS CONFIRMADO» (no cesto do CRIME), «QUATRO IGUAL PEQUENO E UM CONFIRMADO», «DOIS E UM IGUAL QUATRO GRANDE
  CONFIRMADO», «TRÊS E DOIS IGUAL QUATRO GRANDE CONFIRMADO» (na moldura) e «PENA IGUAL CRIME CONFIRMADO» (na porta): todas as palavras ensinadas antes
  ou na sala (`verify_c2_vocabulario` e `verify_vocabulario` OK), nenhuma desconhecida, o CINCO só como nome de cesto. São pesos de cestos, sem
  história escondida: nada contradiz `HISTORIA.md` nem o `LINGUA.md` (o número sozinho é nome, antes da coisa é quantidade; o mesmo QUATRO é nome numa
  frase e quantidade nas outras duas, a lição da s14 cobrada). A porta continua a forma das sentenças antigas, que prepara a linha 2 da s18 sem dizê-la
  inteira. **Só relato, sem mudança:** as duas frases de QUATRO GRANDE têm 7 símbolos (o teto é ~6; o mesmo excesso aceito na Lacuna e na s17), e a
  6ª palavra é a que separa quantidade de nome, então não há o que cortar.
- **A legenda «Iguais por fora.» continua força 1** (`HISTORIA.md` E3, linha da s15, anotada): fala dos cinco cestos, idênticos por fora; a roda diz o
  de dentro de cestos e não aponta ninguém; com o Escrivão na borda, ao mesmo tempo, e relida depois da nota, do manto, como antes. Na mecânica ajuda
  menos que na versão antiga (o "por fora" não aponta as cordas nem a altura; a leitura "pesam igual" as próprias alturas desmentem). Fica (Pedro, 06/12).
- **O título dos autos fica DIZER** (força 0): os cestos não se abrem e o peso só se sabe dito, pelas frases e pela altura; lê-se no cap. 3, não diz
  corda, prato nem que a altura fala. DENTRO, ACIMA e ABAIXO entregariam (e só se leem nos caps. 5 e 6).
- **Atualizados para a máquina nova:** o comentário de `src/story/autos.ts` (s15) e a seção da s15 em `docs/cap2/textos.md` (o nome, a legenda, o
  título, o «sem pensamento» agora diante da roda, as frases novas e o erro, que é a recusa L3 de `story/recusa.ts` nos três idiomas). Nenhum texto
  do jogo mudou (a legenda, o nome na tela e a recusa já estavam nos três idiomas).

## 167. A sala 10 do capítulo 2 refeita: as frases que pesam (`?cap2=1`; enigmista, 06/12)

**O pedido.** Continuar a fila da régua (`docs/DIFICULDADE.md` §11.2, item 4): refazer a s10, «O Arquivo Alto», a 1ª sala com o giz, com uma ideia
nova que não repita outra sala do capítulo (a roda da s15, as duas pesagens, o V, o braço e o fundo da s17, as duas vigas da s18). Justo e muito
difícil (1 em 1000 no máximo, testar à força ≥ 5 vezes o pensar), nenhuma dica de mecânica, o erro reseta a sala (L3), só palavras ensinadas; a planta,
as ligações, o nome, a legenda, o segredo da p23 e a história ficam. Sem vídeo: a solução vai por texto. A régua inteira: `DIFICULDADE.md` §17. A
solução: `PUZZLES.md`, Sala 35.

**A ideia: a frase é um objeto.** Os boatos não estão numa parede: são **tábuas de madeira em pé nas bacias** da balança (a da s7, sem nada
pendurado), doze, em duas estantes baixas de duas filas. Cada tábua pesa pelo tamanho (PEQUENA 1, GRANDE 2, o dobro da altura) e traz uma frase com a
marca BOATO. O Fogo **queima** a tábua em que encosta: ela sai do prato **e** sai da conta da lei. E as frases falam do próprio fogo: «ACENDER DOIS
GRANDE BOATO» vale quando exatamente duas tábuas GRANDES foram queimadas; outras falam do peso do CRIME, uma pedra na bacia da esquerda cujo peso só a
lisa diz (o giz LÊ: «CRIME IGUAL DOIS GRANDE CONFIRMADO»). A lei, na moldura: «DOIS BOATO IGUAL VERDADE CONFIRMADO», contada nas tábuas **de pé** no
julgamento; a cartela: «IGUAL CONFIRMADO». O dado de Peso parado numa bacia pede o julgamento: sim ou não.
**O que cai:** as frases são objetos que pesam e queimam (Baba Is You: a regra é uma coisa); o fogo tira peso (na s7 ele punha); a lei conta o estado
final, não o começo; as frases ACENDER mudam com o próprio fogo (cada queima muda a verdade das que ficam); e o boato que concorda com a lisa, o
único verdadeiro no começo, **tem de queimar**: é queimando a verdade que duas mentiras («ACENDER DOIS GRANDE») viram verdade.

**Por que não repete.** Nada pende de corda, nada cai, nada se lê na altura nem no fundo de um cesto; não há segunda viga nem segunda pesagem; a
informação escondida é a da 1ª sala do giz (a lisa), e o que a sala cobra de novo é a frase como coisa. A 2ª condição que dá resposta única num espaço
grande (a lição de §12.6 da régua: com uma soma só, a resposta única cai no extremo) vem da própria lei: a contagem das tábuas de pé, que o fogo muda.

**A régua (`tools/verify_c2_arquivo.mjs`, reescrito; LÊ o bloco SALA da sala e interpreta as palavras):** o CRIME pesa 4 (a lisa); uma resposta só
entre 8192 tentativas (4096 jeitos de queimar × 2 pratos; 1 em 8192): queimar as duas GRANDES e as quatro pequenas da esquerda que não dizem «ACENDER
DOIS GRANDE», o dado na direita (4 + 1 + 1 = 4 + 2). Guardar o boato verdadeiro de pé: nenhuma resposta (a paridade fecha todos os casos). As leituras
erradas: a queimada continua contando, as ACENDER não mudam, as tábuas não pesam: nenhuma; «pelo menos duas» 135, o peso queimado 154, o número como
peso 43, sem a lisa 223 (a leitura não decide); o hábito do cap. 1 («queimar o que mente agora»): nenhuma; os 16 chutes de padrão não contêm a resposta.
O testador ideal que não lê acha a certa por volta da 1374ª (~11 h a ~29 s a montagem); ao acaso ~33 h; quem lê a lisa e ignora a lei, ~343 a ~380
(~2,6 h); o elo mais fraco é quem faz toda a lógica e não esfrega a lisa, ~112 (~54 min); pensar ~20 min. I 3, O 2, M 2, Inf 2, F 3: nota 12, faixa 3.
**Como se chegou aos números:** buscas (scripts do enigmista, fora do repositório) mostraram que, com dez tábuas, quem só faz assentar acha a resposta
em ~30 a 65 tentativas; com doze e o lado do CRIME só de pequenas, as pesagens que assentam passam de 900, e um recozimento das frases (pesos fixos)
pediu: resposta única, o boato verdadeiro queimado, as leituras erradas sem resposta ou sem decidir, e o pior meio-pensador o mais longe possível.
Achado no caminho: numa resposta única, cada grupo de tábuas iguais (mesmo tamanho, mesmo prato) se divide exatamente pela verdade (trocar duas
mentiras do mesmo grupo daria outra resposta); por isso a resposta queima «as mentiras da esquerda», mas só depois de saber quais mentem.

**A sala no jogo** (`src/scene/rooms/c2arquivo.ts`; a planta, a caixa, as portas, a grade sobre a Balança do cap. 1, as estantes, o lampião, o ensino,
a tábua mais velha, a ala da p23, as vergas e o corredor não mudaram):
- **A balança** cresceu (braço 2,05 m, bacias de 1,4 m) para caber em cada bacia a estante baixa (a fila da frente na areia, a de trás num degrau de
  28 cm) e, atrás dela, o lugar onde o dado posicionado assenta (`dado_z`); a pedra do CRIME fica atrás da estante, à direita da bacia da esquerda.
- **As tábuas:** madeira cinza-parda (o marrom quente virava vermelho de brasa na paleta), as frases a 7 cm de símbolo numa linha só (o motor não
  quebra linha, e cortar a frase mandaria pedaços ao caderno). Queimando (1,3 s), a chama sobe e baixa, a madeira escurece e afunda, as palavras somem;
  sobra cinza. A frase queimada não se lê mais (`hidden`). A mira de Fogo clareia a tábua mirada e só ela queima (ajuda de execução, L2).
- **Saiu:** os braseiros pendurados, as cordas e a régua delas, os boatos e o divisor da moldura (fica a lei), a contagem e o pulso do erro.
- **O contrato do motor:** `recomecar()` (as doze de pé, a balança travada; a lisa lida fica), `estado()`, `ctx.recusa` no erro, o dado volta para a mão.
- **Os verificadores:** `verify_c2_arquivo` reescrito (a lógica, as armadilhas, a sorte, a geometria com o arremesso do motor, a leitura, o giz, a
  história e a p23); `verify_c2_vocabulario` com a s10 nova (exige GRANDE, PEQUENO, CRIME e DADO; MAIS e MENOS não acendem mais).

**Testado no navegador, com ações do jogo** (o giz pela tela na lisa, o Fogo arremessado com a mira, o dado posicionado), no PC (1280 × 720) e no
celular emulado (844 × 390, toque nos botões ARREMESSAR e POSICIONAR), sem erro de página: o erro (duas queimas e o dado na direita) traz o escuro e
a recusa, e a sala volta inteira com a lisa lida; a solução é aceita e a porta abre. `npm run verificar -- --tudo`: tudo passa menos o
`verify_relatorios` (a conferência dos quadros no relatório de erro, no capítulo 1, sem `?cap2=1`), que falha igual no código já commitado, sem esta sala.

**Para os outros.**
- **[cenógrafo]** a arte das tábuas (madeira seca e gasta, legível de pé na frente da bacia; no celular a frase está no limite de 8 px), das estantes
  baixas e do degrau, da pedra do CRIME e da cinza; **a luz das bacias** (as tochas ficam longe: uma luz com causa em cima de cada bacia ajuda a
  leitura); a moldura agora só com a lei (sobra pedra lisa embaixo dela); conferir que nada da arte tapa a fila de trás nem o rótulo do CRIME.
- **[narrador]** as doze frases das tábuas e a lisa nova («CRIME IGUAL DOIS GRANDE CONFIRMADO», «CRIME IGUAL QUATRO PEQUENO», «CRIME IGUAL DADO»...):
  só palavras ensinadas, frases de peso e de fogo; a minha leitura é força 0 para o Escrivão e nenhum final empurrado (o CRIME que pesa boatos queimados
  ecoa a linha 2 sem dizê-la). Conferir a legenda «Tábuas até o teto.» (continua abstrata) e o pensamento da estante (não mudou). Nenhum texto novo.

### 167.1 A arte da s10 nova: a mesa de pesar do arquivista (cenógrafo, 06/12)

**A intenção.** A balança do Arquivo é a mesa onde o arquivista pesava os boatos antes de guardá-los: cada bacia é uma ilha de luz quieta com as tábuas
em fila, e o resto da sala (as estantes, a tábua mais velha) fica na penumbra das tochas. O foco são as frases das tábuas; a lei e a lisa acompanham.
Só `rooms/c2arquivo.ts`; nada do bloco SALA mudou (tamanhos, pesos, frases, o que queima, a lisa, as alturas, o encaixe do dado).
- **Os lampiões das bacias** (`hangLamp`, o mesmo lampião de óleo do canto de leitura, que virou função): um pendurado do teto sobre a borda da
  frente de cada bacia (z 0,85 m à frente do meio dela), a chama a ~3 m: a mais de 1,6 m de qualquer frase e acima delas, fora das linhas de vista
  da lei, da lisa e do rótulo do CRIME, e acima de qualquer arremesso (o mais alto passa a ~2,7 m; sem caixa, como o do canto de leitura). A luz é
  pálida e quase neutra (0xeceeec, 7, alcance 4,2 m), de cima e da frente nas duas filas; o balanço é a metade do outro (luz que anda faz a frase
  piscar). Duas chamas a mais no pool, que só ganham luz de verdade quando o jogador está diante da bacia.
- **A madeira:** uma textura por tamanho, em metros (48 px/m: a GRANDE tem o dobro das linhas, nada esticado), cinza-pardo FRIO (`#45474a`): o
  pardo quente de antes, sob as tochas e o lampião, ainda caía no vermelho de brasa da paleta (pontilhado vermelho nas tábuas da frente, também no
  celular); agora fica cinza-pardo e a cal salta. A quina de cima clara e gasta, o pé um fio mais escuro, as pontas escuras, e o topo e os lados
  serrados mais claros (as faces de lado da caixa pegam essa faixa, `woodGeo`); os veios deslocados por tábua. Sem moldura (é gramática de
  confirmada) e sem nó nem furo de prego (ponto escuro numa tábua lê como número). O clarão da mira de Fogo puxa para o frio (`setRGB(1.22, 1.3,
  1.42)`): a madeira clareada por igual também caía no vermelho.
- **A areia destas bacias**, mais escura e cinza (0x5c5850, só nesta sala): debaixo do lampião, a areia clara da s7 virava a mancha mais clara do
  quadro, laranja, e roubava o olho das frases.
- **A estante baixa e o degrau:** a capa de pedra lavrada do degrau, um dedo mais larga na frente (a quina clara que separa as duas filas), e as
  sombras de contato no pé das duas filas e do degrau (as tábuas pousam, não flutuam). Nada passa da altura de antes; a fila de trás continua se
  lendo por cima da da frente (o verificador confere).
- **A pedra do CRIME** virou um peso: a capa lavrada no alto (1,5 cm mais larga) e a argola de ferro de levantar no topo, de perfil para quem olha
  da frente (de frente, um aro leria como sinal), com a caixa dela para o dado. O rótulo continua à vista por cima das tábuas de trás.
- **A cinza:** um monte baixo de cinza cinza-clara, mais largo que a tábua, com o toco carbonizado do pé dela no meio, em três pedaços de topo
  partido, e um borrão de fuligem no chão da bacia ou no degrau (`ashGeo`, uma geometria só, cor nos vértices). Nada laranja nem pulsando (brasa =
  acendível); some com a tábua de pé de novo na recusa.
- **A estela da lei:** sobrava pedra lisa embaixo da lei. Agora a estela tem a ordem de uma peça lavrada: o friso de duas molduras logo abaixo da
  placa (1,84 a 1,98 m), as pilastras das quinas com capitel, o rodapé, numa pedra um pouco mais clara (a quina que pega a luz desenha a peça), e o
  corpo entre as pilastras em três fiadas de silharia rústica com junta funda, só na horizontal. De propósito, nada de quadro, painel ou retângulo
  liso no meio: imitaria a lisa (pedra lisa emoldurada, para o giz) e moldura em volta de frase é gramática de confirmada. Tudo a 13 cm da pedra
  no máximo, atrás das bacias, onde o jogador não chega; com caixa para o dado.
- **Intocado de propósito:** as tábuas (tamanho, lugar, frases), o degrau (altura e fundo), a pedra (caixa e rótulo), a lisa e a sua estela, a lei,
  a cartela, as tochas, a ala da p23 e a tábua mais velha.
- **Conferido:** `verify_c2_arquivo` OK com as mesmas contagens de arremesso de antes (e numa cópia com as caixas novas, a da argola e a da estela,
  as contagens não mudam); `verify_colisao --sala 35` e `--resolvidas` sem buraco (o mesmo miúdo de antes); `npm run verificar` e o build OK; no
  navegador (PC 1280 × 720 e celular 844 × 390), a solução com arremessos de Fogo reais (`act()` mirando cada tábua) e o dado posicionado na
  direita: aceita, a porta abre, sem erro de página. Dois arremessos falharam num lugar e passaram do lado (a E3 no PC, a E5 no celular); repetidos
  com o código de antes, falham do mesmo jeito e ao acaso (a física no Chromium sem GPU): não é da arte.
- **Para depois:** um pontilhado vermelho fraco ainda aparece às vezes numa das tábuas da frente da bacia da direita, também sem os lampiões (já
  estava antes); a suspeita é a luz da sala de baixo (a Balança do cap. 1, vista pela grade) chegando por baixo do chão. Não é desta camada.

### 167.2 A s10 nova, conferida pelo narrador (06/12)

Sem mexer no puzzle nem pôr texto novo na sala (nenhum pensamento, nenhuma fala diante das bacias: qualquer frase ali seria a dica).
- **As frases passam.** As doze tábuas («ACENDER n GRANDE/PEQUENO BOATO» e «CRIME IGUAL QUATRO GRANDE / TRÊS PEQUENO / QUATRO PEQUENO / DADO BOATO»),
  a lisa «CRIME IGUAL DOIS GRANDE CONFIRMADO», a lei «DOIS BOATO IGUAL VERDADE CONFIRMADO» e a cartela «IGUAL CONFIRMADO»: só palavras do cap. 1 e
  CRIME, que é rótulo na própria pedra e achado na tábua mais velha (`verify_vocabulario`, `verify_c2_vocabulario` e `verify_c2_arquivo` OK); no
  máximo 5 símbolos; o número antes da coisa é quantidade (`LINGUA.md`); ACENDER como estado («n tábuas queimadas») é a gramática das portas do cap. 1.
- **Sem história escondida que contradiga.** O CRIME com peso é a medida do capítulo (a linha 2, `pena igual crime boato`) sem dizê-la. A matéria
  ajuda o erro plantado em vez de desmenti-lo: o boato é madeira e queima, o CONFIRMADO é pedra (a lisa, as estantes), que é o que «o que está
  talhado não mente» faz crer até o cap. 4. E a lição da sala, queimar a verdade para que duas mentiras fiquem verdade, rima com as sentenças
  antigas falsificadas em CONFIRMADO (Parte C) sem apontar quem falsificou.
- **Força 0 para o Escrivão** (como o enigmista leu): pesos e fogo de tábuas, nada dela, nada de quem escreve; por isso fica fora da tabela E3 (só
  uma nota na linha da s10 de `HISTORIA.md`). **Nenhum final empurrado**: nenhuma frase traz NÃO, DE NOVO, LANÇAR nem ordem sobre a sentença dele.
  **Só relato:** «CRIME IGUAL DADO BOATO» é a única com eco possível (o dado é a marca que falta na linha 7; a folha dela da s4 diz que o dado «pesa mais quando eu durmo»); é
  falsa no puzzle, termina em BOATO e não liga o dado a ninguém: fica.
- **A legenda «Tábuas até o teto.» continua abstrata**: diz o lugar (as estantes), não que as tábuas pesam, queimam ou mentem. Fica.
- **Atualizados para a sala nova:** a seção 3 de `docs/cap2/textos.md` (saíram a lisa e o boato dos braseiros e as legendas próprias do erro; o erro
  é a recusa de `story/recusa.ts`, já nos três idiomas), o comentário do título CRIME em `src/story/autos.ts` (continua força 0; não ajuda no puzzle)
  e a nota na linha da s10 de `HISTORIA.md`. Nenhum texto do jogo mudou.

## 168. A tela cheia que não cai e é forçada (pedido do Pedro, 06/12)

> «Quando o jogo está em tela cheia, assim que começa um loading, sai da tela cheia» (no navegador, sem instalar; mais no PC). E: «no PC já deveria
> forçar ele começar em tela cheia, não ter apenas a opção».

- **Por que caía.** O jogo recarrega a página para começar, continuar, apagar o espaço ativo e voltar à tela inicial (`save.ts` `play`, `scene.ts`
  `toTitle`), e todo navegador sai da tela cheia quando a página recarrega. Não há como manter a tela cheia de uma página através do recarregar.
- **A moldura.** No navegador, a página de cima virou uma moldura: um iframe do próprio jogo (mesmo endereço) ocupando a tela toda (`src/main.tsx`;
  o jogo de antes está em `src/boot.tsx`, carregado só dentro do iframe). A tela cheia é pedida na página de cima, e o jogo recarrega dentro do
  iframe sem que ela caia. Sem moldura: no app instalado (já é tela cheia), no `?admin=1`, no `?bench=1`, nos testes automáticos
  (`navigator.webdriver`: os verificadores continuam vendo a página como antes), onde não há tela cheia (iPhone) e com `?semmoldura`.
- **Forçada.** Configurações → Imagem → Modo de tela agora é uma escolha **gravada** (`config.fullscreen`): no PC começa em **Tela cheia**, no celular
  em Janela. Com Tela cheia, se ela cair (o Esc segurado, trocar de janela), o próximo clique, toque ou tecla a pede de novo (`src/fullscreen.ts`;
  o navegador só deixa pedir dentro de um gesto do jogador, então o 1º clique na tela de carregamento ou no idioma já entra). Com Janela, sai e
  não volta.
- **O mouse preso e a tela cheia no mesmo clique.** Pedir a tela cheia gasta o gesto, e o navegador recusava prender o mouse no mesmo clique
  (medido: `NotAllowedError`). A tela cheia é pedida um tique depois do soltar, quando o jogo já prendeu o mouse no apertar; assim os dois dão certo.
- **O Esc.** No Chrome e no Edge, com a tela cheia o jogo trava o Esc (`navigator.keyboard.lock`): o Esc abre a pausa sem sair da tela cheia, e
  sair dela é segurar o Esc (o navegador avisa). No celular, ao entrar, a tela deita (como antes).
- **As estatísticas.** Dentro da moldura, quem trouxe o jogador é o referrer da página de cima (`stats.ts`), não o do iframe.
- **Testado** (Chromium, 1280×720, sem a marca de teste automático): o 1º clique no jogo prende o mouse e entra em tela cheia; o Esc abre a pausa e a
  tela cheia fica; «Voltar à tela inicial» recarrega o jogo e a tela cheia fica; recarregar o iframe à mão, idem; nenhum erro de página.
- **Duas correções depois (06/12).** (1) O jogo agora é importado depois que a página pode já ter disparado o `load`: o registro do service worker
  (o jogo offline), que esperava o `load`, passa a rodar na hora quando ele já passou (`boot.tsx`; conferido no build: registrado e ativo dentro da
  moldura). (2) Pela mesma razão, o modo 'play' chega antes do fim do carregamento: o `verify_relatorios` passa a esperar o jogo pronto
  (`__mdd.boot().ready`) antes de medir os quadros (para o jogador nada muda).

## 169. A sala 7 do capítulo 2 refeita: a queda acesa e a queda apagada (`?cap2=1`; enigmista, 06/12)

**O pedido.** Continuar a fila da régua (`docs/DIFICULDADE.md` §11.2, item 5): refazer a s7, «A Balança Acesa» (na tela, «A Balança de Areia», §164), a 1ª sala de Fogo +
Peso depois das de ensino do Peso, ainda antes do giz. Ponto de partida: «a regra dos braseiros pendurados, sem contagem e com dois pratos por lado»,
mas sem a 2ª viga que assenta junto (é a ideia central da s18, §160), sem repetir a s10 (§167: as tábuas de boato que pesam e queimam), a s15 (§166: a
altura pela roda) nem a s17 (§165: duas pesagens, o V, o braço, o fundo do cesto). Justo e muito difícil (1 em 1000 no máximo, testar à força ≥ 5 vezes
o pensar), nenhuma dica de mecânica, o erro reseta a sala (L3), só palavras ensinadas; a planta, as ligações, o furo, a p21, o nome e a legenda ficam.
Sem vídeo: a solução vai por texto. A régua inteira: `DIFICULDADE.md` §18. A solução: `PUZZLES.md`, Sala 32.

**A ideia: o Fogo derruba de dois jeitos, e as duas condições olham conjuntos diferentes.** Sete braseirinhos pendurados sobre as bacias (quatro na
esquerda, três na direita; PEQUENO 1, GRANDE 2; o número no corpo é o nome; dois não têm nome). O Fogo **nas brasas** acende o braseiro: a corda
queima na boca e ele cai **aceso**. O Fogo **na corda à vista**, acima da argola (o gesto das pedras da Lousa de Pedra, s5), arrebenta a corda ali e ele
cai **apagado**. A balança pesa **o que caiu**; a lei («TRÊS BOATO IGUAL VERDADE CONFIRMADO») conta boatos sobre **o que arde**: três «a E CINCO» e
duas frases de quantidade, «ACENDER CINCO BRASEIRO» e «ACENDER TRÊS PEQUENO BRASEIRO» (o número antes da coisa é quantidade; sozinho, é nome; o
par mínimo que o `LINGUA.md` põe na s7 continua aqui, agora na mesma parede). A porta não diz quantos (saíram «ACENDER TRÊS BRASEIRO» e os três
soquetes); na cartela, «IGUAL CONFIRMADO». **O que cai:** «o fogo só acende» (pode só derrubar), «o que cai, arde» (a resposta precisa de um peso que
não arda), «ACENDER n conta as ignições» (aqui é quantos ardem no julgamento) e «a porta diz quantos».

**A 2ª condição (o que substitui a viga dupla da proposta).** Na s18 são duas igualdades de PESO ao mesmo tempo; na s10, a lei conta as tábuas de pé,
o mesmo conjunto que a balança pesa. Aqui a lei e a balança olham **dois conjuntos que só o jeito de derrubar separa** (o que arde e o que caiu): com
uma soma só, o espaço grande não tem resposta única (§12.6 da régua); com a lei sobre o fogo e a balança sobre o peso, tem, no meio do espaço. Os
«dois pratos por lado» da proposta serviam à viga dupla e saíram.

**A régua (`tools/verify_c2_balanca_acesa.mjs`, reescrito; LÊ o bloco SALA da sala):** uma resposta só entre **4374** tentativas (3 jeitos por braseiro
× o lado do dado; **1 em 4374**): acender nas brasas o DOIS, o CINCO, o TRÊS e o QUATRO; arrebentar a corda do pequeno sem nome da direita; o UM e o
pequeno sem nome da esquerda ficam; o dado na esquerda (2 + 1 + 2 = 2 + 1 + 2). **As ideias travam sem elas:** quem só derruba acendendo, ou só
arrebenta cordas (o hábito da s5), cai em contradição (nada a chutar). As leituras erradas: «arde» como «caiu», nenhuma; o número antes da coisa como
nome, 42; «boato é mentira», 391; o E como OU, «só um» ou «mesmo estado», 147, 86 e 114; o número como peso e o GRANDE contando um dão uma resposta
única, e errada (recusada). O testador ideal (sabe a física, não lê) testa as 546 que assentam: ~1,8 h a ~24 s a montagem; ao acaso ~14,5 h; pensar
~15 min (7 vezes). **O elo mais fraco:** quem pula uma das duas frases de quantidade e faz todo o resto fica com 10 ou 11 tentativas (~2 min); o
§91 aceita (é chute de quem já fez quase toda a dedução), e fica registrado. I 3, O 2, M 2, Inf 1, F 3: nota 11, faixa 3.
**Como se chegou aos números:** buscas (scripts do enigmista, fora do repositório). A água nas bacias (o aceso que cai na água apaga) e os braseiros
em gaiola que só o prato subindo acende foram medidos e largados: a água deixava a balança pinar o resto quase nunca; a gaiola (que repetia o poste
que sobe da C7) dava espaços de 9 estados. Com a corda, seis braseiros davam resposta única mas só ~180 tentativas que assentam (o testador ficava a 4
vezes o pensar); com sete, a busca exaustiva das frases (4 e 5 de um catálogo de 27, a lei de 1 a 3) achou uma família só que passa em tudo (toda frase
necessária, as duas ideias travando, a quantidade lida como nome sem decidir): a estrela «a E CINCO» com as duas de quantidade e a lei TRÊS.

**A sala no jogo** (`src/scene/rooms/c2balancaacesa.ts`; a planta, as portas, o furo, a verga, a estela, as tochas, o nicho e o segredo da p21, o
desgaste e a arte do §132.1 não mudaram):
- **A balança** cresceu (braço 1,6 m, bacias de 1,1 m de raio) para caber quatro braseiros numa bacia; a laje e a régua acompanham. Os braseiros
  pendem a 2,4 m (eram 2,25): a lei, no alto da estela, passa por baixo deles; a linha mais baixa dos boatos, por cima das chamas na areia.
- **A corda à vista é alvo.** A mira de Fogo escolhe o que está mais perto da linha do olhar: as brasas (elas avermelham de leve) ou a corda acima
  da argola (ela clareia), e o arremesso vai até o ponto mirado; com a mira, só o mirado conta (ajuda de execução, L2). Pela corda, uma chaminha
  queima no ponto do toque (o tempo da corda, 0,8 s, depois da cena do dado), a corda arrebenta ali, o pedaço de cima fica na régua e ele cai
  apagado com a ponta solta. Caído apagado, o Fogo o acende na areia (não abre estado novo: é o mesmo que cair aceso).
- **A moldura** tem três linhas (os cinco boatos em duas colunas) e a lei acima; os nomes no corpo, 16 cm (8,2 px no celular no mais longe). Os dois
  sem nome têm o ferro liso.
- **O julgamento:** o dado de Peso parado numa bacia, com nada caindo; aceito, o ferrolho corre, a balança assenta e os boatos verdadeiros acendem;
  recusado, nada pende, nada acende, nada conta: `ctx.recusa`.
- **O contrato do motor:** `recomecar()` (os sete pendurados de novo, apagados, nas cordas refeitas; a balança travada; o dado volta; o segredo
  fica), `estado()`, `ctx.recusa`. **Saiu:** a frase da porta, os soquetes, a contagem das ignições e o frio.
- **Os verificadores:** `verify_c2_balanca_acesa` reescrito (a lógica, o caminho da dedução passo a passo, a sorte, a geometria com o alcance do
  Fogo nas brasas e na corda de pé rente a cada bacia, a leitura da moldura com os sete caídos, o furo, a p21); `verify_c2_vocabulario` com a s7 nova
  (exige PEQUENO, DOIS a CINCO, E; GRANDE, MAIS e MENOS não mais).

**A s10 nova não reaproveitou o puzzle da s7** (conferido): dela ficou a balança de pratos por cima (`makeRoberval`, maior); a s10 tira peso
queimando frases de madeira, a s7 põe peso derrubando braseiros e separa o que arde do que pesa. As duas têm a lei sobre o fogo e a cartela IGUAL
(ferramentas do capítulo), não a mesma ideia; a s10 continua a torção natural (a frase vira a coisa que queima).

**Testado no navegador, com ações do jogo** (o Fogo arremessado com a mira, nas brasas e na corda; o dado de Peso posicionado), no PC (1280 × 720) e
no celular emulado (844 × 390, toque nos botões ARREMESSAR e POSICIONAR), sem erro de página: o erro (os quatro e o pequeno sem nome da direita
acesos nas brasas, o dado na esquerda: assenta, mas ardem cinco e «ACENDER CINCO BRASEIRO» vira verdade) traz o escuro e a recusa, e a sala volta
inteira (o `__mdd.recusas()` confere o estado de antes e o de depois iguais); a solução (quatro nas brasas, a corda do pequeno da direita, o dado na
esquerda) é aceita e a porta abre. `npm run verificar -- --tudo`: tudo certo (inclusive a colisão de todas as salas, a recusa e os relatórios).

**Para os outros.**
- **[cenógrafo]** a arte da balança maior (as bacias de 1,1 m, a laje, a régua de sete); a corda acima da argola legível como alvo (de pé rente à
  bacia sobram de 16 a 39 cm dela ao alcance: o verificador lista); os dois sem nome lidos como «sem nome», não como gastos; a moldura com três
  linhas (a de baixo passa 3 cm acima das chamas na areia; conferir de olho com os sete caídos); a parede da porta sem a frase e os soquetes (fica
  pedra, ou um acabamento sem escrita); a ponta de corda que cai com o braseiro e a chaminha na corda (hoje funcionais).
- **[narrador]** as frases novas («DOIS E CINCO», «TRÊS E CINCO», «QUATRO E CINCO», «ACENDER CINCO BRASEIRO», «ACENDER TRÊS PEQUENO BRASEIRO», todas
  BOATO; a lei «TRÊS BOATO IGUAL VERDADE CONFIRMADO»): só palavras ensinadas, sem história (a minha leitura: força 0, nada do Escrivão nem dela); a
  legenda «Tudo aqui pende.» continua abstrata (não diz corda, fogo nem queda); o título dos autos ACENDER (`story/autos.ts`) continua cabendo, a meu
  ver. **O E:** o único achado forte antes da s7 é o relevo da s4 (o `verify_c2_vocabulario` passa porque conta o acender dos «a E b» verdadeiros no
  julgamento aceito); um 2º achado antes da s7 (um relevo pequeno, como o da s4) deixaria o ensino mais firme. Nenhum texto novo.
- **[sonoplasta]** a corda que arrebenta usa o som de acender; um estalo de corda seria mais claro.

### 169.1. A s7 nova: a arte e a leitura (cenógrafo, 06/12)

Só aparência e acabamento. **Não mudaram:** o bloco `SALA` (pesos, posições, alturas, o alcance da corda e das brasas, a moldura, as linhas, as
chamas na areia), a mira, o toque, o que queima, os tempos, o julgamento, as frases. `verify_c2_balanca_acesa` igual (a corda à vista, de pé rente à
bacia: 34, 19, 38, 34, 16, 39 e 16 cm).
- **A bacia grande** (`makeRoberval`, opção nova `forja`, só a s7 liga): a bacia de 2,2 m numa coluna de 7 cm lia como bandeja num palito. Ganhou o
  lábio mais grosso (3,2 cm), a cinta escura no meio da parede, oito tiras de ferro do lábio ao fundo e, embaixo, duas escoras da coluna até a cruz
  (no meio do par de barras do travessão: não cruzam nenhuma). Tudo abaixo da borda e dentro do raio: o que se vê por cima e a caixa não mudam; um
  desenho a mais por bacia. A s10 e a s9 não ligam a opção (não testei lá; ficam como estavam).
- **As correntinhas** dos braseiros passaram ao ferro escuro: no claro, caídos e acesos, a chama de baixo ainda pintava as três de laranja e o
  triângulo (o glifo ACENDER) voltava. Ficou mais fraco, não sumiu de todo (é a forma de três correntes numa argola).
- **A corda à vista** lê como corda, sem sinal: 4,5 cm em vez de 3,5 (rente à bacia, ~3 px no celular em vez de ~2) e a **torção** (listras em
  diagonal, uma volta a cada 6 cm, em cinza; a cor continua no material, e o clarão da mira é o mesmo). Pensei num nó acima da argola e larguei: a
  corda passa pela argola e desce até a travessa (é o que diz «aceso, cai»); um nó ali diria que ela está amarrada na argola, e queimar na boca não
  derrubaria nada.
- **A chaminha na corda:** a língua um pouco maior, um brilho em volta dela e uma luva escura que cresce no ponto do toque; o resto da corda fica
  palha (antes ela escurecia inteira, como na queima pela boca). Arrebentada, a ponta de cima fica com carvão e uma brasa que **esfria em ~3 s, sem
  pulsar** (brasa pulsando é a marca do que se acende). Pela boca (aceso), a corda escurece como antes e a ponta que sobra também ganha carvão e brasa.
- **A ponta solta:** o pedaço entre a argola e o ponto do toque (do tamanho certo, 5 a 39 cm) desce em pé com ele; na areia, **tomba por cima do
  lábio** em 0,3 s e o que sobra pende por fora da bacia, com a brasa na ponta. Tombada, fica abaixo da argola (a linha até a moldura passa livre).
- **Os sem nome:** conferidos de perto, de lado e do lugar de leitura, leem como **ferro liso e inteiro**, iguais aos outros em tudo menos o nome
  (mesmas tiras, lábio, correntes, brasas; nada riscado, enferrujado ou torto). Não pus nada neles de propósito: qualquer marca (faixa vazia, risco,
  plaquinha) leria como «nome apagado» ou como a face de um dado.
- **A moldura com os sete caídos e acesos:** conferida de olho do lugar de leitura (PC e celular). Os 3 cm do verificador são o pior caso, sem
  contar o lado: em perspectiva, os caídos ficam nas pontas da moldura ou fora dela, e as chamas baixas ficam ~20 a 40 px (PC) abaixo da linha de
  baixo. Não mexi na moldura.
- **A parede da porta**, sem escrita: duas **pilastras** de pedra lavrada emolduram o arco (base, capitel, sobem até a viga da parede, que assenta
  nelas) e, no vão da direita, o **banco de espera** (onde quem ia ser pesado sentava: o assento gasto no meio, o chão gasto na frente, a linha da
  água no pé da parede). Larguei a placa lisa (leria como a frase apagada), o nicho e o arco cego (leria como outra porta). Tudo com colisão.

**Testado:** `npx tsc`, `npm run verificar` (tudo certo), `verify_c2_balanca_acesa`, `verify_colisao --sala 32` (zero buracos, também com
`--resolvidas`). No navegador (`?cap2=1`), PC 1280 × 720 e celular 844 × 390 com os botões: o erro (cinco acesos nas brasas, o dado na esquerda) é
recusado e a sala volta inteira; a solução com arremessos reais (quatro nas brasas, a corda do pequeno sem nome da direita) e o dado posicionado na
esquerda: aceita, a porta abre. Nenhum erro de página.

**Para depois:** a `forja` na s10 e na s9, que têm bacias ainda maiores (1,4 e 1,3 m), depois de olhar lá; o banco quase não aparece de longe (a
parede da porta é a mais escura da sala, e assim deve ficar: o foco é a moldura e a porta).

### 169.2. A s7 nova conferida pelo narrador, e o 2º achado do E (narrador, 06/12)

**As frases da moldura** (a lei «TRÊS BOATO IGUAL VERDADE CONFIRMADO»; «DOIS E CINCO», «TRÊS E CINCO», «QUATRO E CINCO», «ACENDER CINCO BRASEIRO»,
«ACENDER TRÊS PEQUENO BRASEIRO», todas BOATO; na cartela, «IGUAL CONFIRMADO»): **ficam como estão.** Só palavras do cap. 1 mais o E (cap. 2, s4);
de 4 a 5 símbolos; nenhuma desconhecida; a ordem é a do `LINGUA.md` (verbo primeiro nas de quantidade; a qualidade antes da coisa em «TRÊS PEQUENO
BRASEIRO»; o número sozinho é nome). «ACENDER ... BOATO» (o verbo com a marca BOATO) já tem precedente na s10 (§167.2). O TRÊS em três papéis (o
nome de um GRANDE, a quantidade da lei e a de «TRÊS PEQUENO») é o par mínimo de propósito. **Força para o Escrivão: 0** (concordo com o enigmista:
nada dela nem dele; pesos, fogo e boatos da Casa); nenhum final empurrado. Uma nota, sem pedido de mudança: os «a E b» não têm verbo; que falam do
que ARDE vem do relevo do E (os dois acesos) e das duas frases com ACENDER na mesma parede. É o ponto mais fino da leitura, e o verificador mede a
leitura errada («caiu» no lugar de «arde»: nenhuma resposta, o jogador fica preso, não acerta por engano).

**A legenda** «Tudo aqui pende.» / «Everything here hangs.» / «Aquí todo pende.» **fica**: diz o lugar (o que se vê pendurado ao entrar), não
corda, fogo nem queda. **Sem pensamento nem fala nova na sala.**

**Correções nos documentos:**
- `LINGUA.md` (Gramática): o par nome/quantidade agora fica **na moldura** («DOIS E CINCO» ao lado de «ACENDER CINCO BRASEIRO»), não «com a frase da
  porta» (a porta não diz mais quantos).
- `story/autos.ts`: o comentário do título ACENDER dizia «o que se acende é o que se pesa», o contrário da sala nova (a lei conta o que arde, a
  balança o que caiu). O título fica (é o verbo das frases da moldura, força 0) e não ajuda: lido como «o que cai, arde», reforça a suposição que a
  sala derruba.
- `docs/cap2/textos.md`: a entrada da s7 (nome, legenda, título, as frases, o E). `HISTORIA.md`: nada descrevia a s7 antiga (só o nome na tela, que
  continua certo); o 2º relevo do E não entra na tabela de pistas (E2): é ensino da língua, força 0.
- **Para o enigmista** (não mexi): o §169 diz «A Balança Acesa (na tela, a mesma)», mas na tela ela é «A Balança de Areia» (§164,
  `roomnames.ts`). No cabeçalho de `c2balancaacesa.ts`, «pendem os seis braseiros» (são sete) e, no bloco da moldura, «os quatro boatos» (são
  cinco): comentários velhos, deixados para não cruzar com a passada do cenógrafo no arquivo (§169.1). O `docs/cap2/puzzles.md` (s4/s5) pode ganhar
  uma linha sobre o 2º relevo.

**O 2º achado do E (pedido do enigmista).** Na **s5, A Lousa de Pedra**, a mesma tábua do relevo da s4 (`achadoRelief(..., 'e')`), menor (1,1 m de
desenho; a da s4 tem 1,6), com o glifo E talhado entre os dois braseiros acesos de cima, como lá (vai ao caderno quando se olha), sem frase embaixo.
A Casa repete o sinal, como o JULGAR da s13 volta na s18. **Onde:** na parede da esquerda da lousa 1 (x = −5, z = −2,35, o meio do desenho a 1,6 m),
entre as duas tochas da esquerda (1,75 m de cada uma), virada para a sala; não tapa nada de puzzle (a ardósia, as placas e as cordas ficam a mais de
2,8 m), e a tábua sai 24 cm da parede, com caixa e retângulo (`verify_colisao --sala 30`: nenhum buraco). **Por que na s5 e não na s6:** a s6 é a
sala dos braseiros que se acendem um pelo outro; dois acesos talhados ali leriam como dica dela («acender dois»). Na s5 o Fogo só queima cordas:
os braseiros do relevo não apontam para nada da sala. Nenhuma palavra nova; força 0. Conferido numa captura no navegador (1280 × 720): o par aceso
e o E se leem da grade da lousa 1. `verify_c2_vocabulario`: a s5 mostra agora `figura: e, brasa`, e o E chega à s7 com dois achados fortes.

## 170. A sala 8 do capítulo 2 refeita: passar do ponto e acertar (`?cap2=1`; enigmista, 06/12)

**O pedido.** Continuar a fila da régua (`docs/DIFICULDADE.md` §11.2, item 6): refazer a s8, «As Pontes Levadiças» (na tela, a mesma), ainda antes do
giz. Ponto de partida: «as pontes com as cordas encadeadas» (pedras que pendem de pedras: a de cima derruba as duas, a de baixo só a de baixo, a lição
da Balança do cap. 1; cinco cordas por ponte; mais de 1000 conjuntos; a volta à entrada continua), sem repetir a s7 (§169: o Fogo na corda ou nas
brasas), a s15 (§166: as cordas cruzadas, a altura pela roda), a s10 (§167: tábuas que pesam e queimam), a s17 (§165: duas pesagens) nem a s18 (§160:
duas vigas). Justo e muito difícil (1 em 1000 no máximo, testar à força ≥ 5 vezes o pensar), nenhuma dica de mecânica, o erro reseta a sala (L3), só
palavras ensinadas; a planta, as ligações, o nome e a legenda ficam (a sala não tem gema, folha, segredo nem furo). Sem vídeo. A régua inteira:
`DIFICULDADE.md` §19. A solução: `PUZZLES.md`, Sala 33.

**Por que só as cadeias não bastavam.** Com as pedras à vista, cada ponte vira uma conta («qual corte deixa IGUAL?»), e a própria ponte responde (o dado
a ergue; recolhido, ela fica ou cai): um oráculo por ponte, e a soma das três buscas ficava perto do pensar. A ideia veio de duas peças novas:

**A caixa do contrapeso (X e Y).** O cesto da X e o da Y ficam numa caixa de pedra pendurada no alto enquanto a ponte está no fundo: o dado não chega
neles e o Fogo não vê as cordas deles. A ponte só sobe pelo Fogo, **passando do ponto** (queimar pedras da laje até ela ficar mais leve que o cesto);
ao subir, o cesto desce abaixo da boca da caixa e as pedras dele aparecem; acerta-se queimando pedras do cesto até IGUAL, e IGUAL fica onde está: em
cima. O hábito da s3 e da 1ª versão («deixar IGUAL e erguer com o dado») não fecha aqui. **A Z** é o avesso: o cesto dela (no nicho da entrada) não tem
corda, então passada do ponto não tem conserto; ela tem de ficar IGUAL **embaixo** (queimando da ilha 2) e é o dado no cesto, da entrada, que a ergue
(a volta).

**O julgamento: a placa lê «IGUAL TODOS CONFIRMADO».** A lei, nova, na parede do fundo (glifos de 48 cm, lidos do alto da ilha 2); a porta continua
com a frase da sala 1. O dado de Peso parado na placa, com tudo quieto: a Casa aceita só se **as três pontes estão iguais**, não só em cima (178 jeitos
de queimar deixam chegar à placa; um é aceito). A cartela IGUAL das rodas não acende antes do aceite (L2): em cima, a ponte que passou do ponto e a
igual parecem a mesma. Errado: `ctx.recusa({ entrada: true })`.

**A régua (`tools/verify_c2_levadicas.mjs`, reescrito; LÊ o bloco SALA da sala):** 12 × 12 × 12 = **1728** cortes, **1 em 1728**: X, a corda de baixo
da laje e a de baixo do cesto (4 = 4); Y, a do meio da laje e a de cima do cesto (3 = 3); Z, a do meio da cadeia da esquerda e a de cima da da direita
(3 = 3, embaixo); o dado no cesto Z da entrada, recolher, o dado na placa (9 ações com o dado, ~110 s). Em cada ponte um corte só deixa IGUAL; lidas
como cordas soltas, 6, 6 e 3 (não decide). Toda corda fora da solução mata a sala (12 961 de 14 508 estados sem saída sem o escuro); «só para a frente»
não sai; sem o dado no cesto Z não sai (o Peso está na dedução); «IGUAL primeiro» na X e na Y não sai. As pistas são necessárias: sem as caixas, a
sala sairia sem passar do ponto; sem a lei, a Casa aceitaria 179 jeitos; sem as cadeias, vários IGUAIS por ponte. **O custo:** ~119 s a montagem e a
recusa; ao acaso ~29 h; o testador que sabe a física e não lê a lei ~3 h (11,8 vezes o pensar, ~15 min); o andarilho cego não sai em 20 000 ações.
**O elo mais fraco:** quem lê a lei e entende tudo, menos a conta, e mede ponte por ponte com o dado na laje (a medida certa leva a ponte ao fundo para
sempre: custa um recomeço) gasta ~17 min; o §91 aceita (é quem já fez a dedução toda, menos somar uns e dois), e fica registrado. I 3, O 2, M 2, Inf
2, F 3: nota 12, faixa 3.

**A sala no jogo** (`src/scene/rooms/c2levadicas.ts`; a planta, os lances, os poços, a verga, a viga-guia da Z, as beiras, os lampiões, o nicho, o
desgaste e a arte do §133.1 não mudaram):
- **As cadeias.** Cada corda tem `pai` (a corda da pedra de onde ela pende); queimada, ela e tudo o que pende dela caem juntas e ficam empilhadas no
  fundo. PEQUENO 0,28 m, GRANDE 0,38 m. Os cestos ganharam pedras presas (`fixas`).
- **O mastro.** As cadeias da laje pendem de um mastro de ferro na face dela, com o braço a 3,6 m acima do piso (era um braço 30 cm abaixo): com a ponte
  no fundo, as pedras ficam quase na altura da mão de quem está do lado de cá, e o Fogo chega nelas de lado (de cima, a pedra de cima tapava a corda
  de baixo; medido no navegador e no verificador).
- **A zona de queima** é a corda e a pedra que ela segura (o Fogo que encosta numa pedra queima a corda que a segura; a regra do §133.2 já contava o alto
  da pedra), com o raio que cobre o lado da pedra; a mira de Fogo leva o arco ao meio da pedra, mire-se a corda ou a pedra; nada queima com a ponte
  andando (nenhuma ponte para no meio por uma queima). A mira e a ajuda de mira não acham corda dentro da caixa (o ícone do Fogo não diz que há algo
  lá).
- **As caixas** (X: de 1,5 a 4,64 m; Y: de 3,4 a 6,21 m; com tampa e o furo da corrente de 30 cm, menor que o dado), a boca abaixo do olho de quem
  está do lado de cá. As rodas da X e da Y subiram (5,95 e 7,525 m) para caber o curso do cesto alto.
- **O contrato do motor:** `recomecar()` (as quinze pedras de novo, as pontes no fundo, a placa, a porta fechada, nada aceso), `estado()`, a recusa na
  placa. Cair num poço continua sendo o escuro e a sala reposta (não é julgamento; é também o jeito de recomeçar uma sala sem saída); com a sala
  resolvida, a queda só leva à entrada e as pontes ficam como a Casa aceitou. **Saiu:** o pensamento «A pedra ficou lá embaixo. Não volta sozinha.»
  (explicava a mecânica; §159, item 4).
- **Os verificadores:** `verify_c2_levadicas` reescrito (as cadeias e os cortes, a geometria das caixas e do mastro, o Fogo nas quinze cordas com o
  arremesso do motor, a ajuda de mira a 60 quadros e sem ajuda, o posicionar pelo raio do motor, o plano por zonas com 14 508 estados, os hábitos, as
  pistas necessárias, os testadores; ~40 s); `verify_c2_vocabulario` com a s8 nova (exige IGUAL, TODOS, CONFIRMADO).

**Testado no navegador, com ações do jogo** (doze arremessos de Fogo com a mira, o dado posicionado no cesto Z e na placa, o recolher), no PC (1280 ×
720) e no celular emulado (844 × 390, toque em ARREMESSAR, POSICIONAR e RECOLHER), sem erro de página: o erro (a X e a Y passadas do ponto sem
acertar, a Z certa, o dado na placa) traz o escuro e a recusa, e a sala volta inteira (`__mdd.recusas()`: o estado de depois igual ao do começo), o
jogador na entrada; a solução é aceita e a porta abre. `npm run verificar -- --tudo`: tudo certo (inclusive a colisão de todas as salas e a recusa,
que agora cobre a s8).

**Para os outros.**
- **[cenógrafo]** as duas caixas do contrapeso estão em pedra lavrada simples, com uma cinta de ferro na boca e a tampa (ler como «a caixa do
  contrapeso», pendurada da verga, não como coluna); o mastro da laje (ferro claro, como a cinta) e o braço no alto, com a mão-francesa; as pedras em
  cadeia (PEQUENO e GRANDE, o olhal de baixo da pedra que segura outra); as pedras caídas empilhadas no fundo. A legibilidade das pedras do cesto da X
  vista da entrada (18,6 px no celular) e a da lei (8,5 px do alto da ilha 2) passam; as rodas da X e da Y subiram (o garfo até a verga encurtou).
- **[narrador]** a lei nova em glifos, «IGUAL TODOS CONFIRMADO» (só palavras ensinadas; força 0, nada do Escrivão nem dela); a legenda «A porta, lá no
  alto.» continua abstrata; o título dos autos `voltar` continua cabendo (a volta à entrada é pedida pela Z). Nenhum texto novo nos três idiomas.
- **[sonoplasta]** a cadeia que cai inteira toca um `weightDown` só (um som de pedras caindo juntas seria mais claro).

### 170.1. A s8 nova: a arte das caixas, do mastro e das pedras caídas (cenógrafo, 06/12)

Só aparência. **Não mudaram:** o bloco `SALA` (pesos, cordas, cadeias, alturas, as caixas do contrapeso, o mastro, as rodas), a mira, a zona de
queima, o que o dado alcança, as caixas do dado das peças e das caixas do contrapeso, os tempos, o julgamento, as linhas de texto e a lei.
`verify_c2_levadicas` igual (ele não vê a arte: as caixas do dado são as mesmas; o que entrou é malha, e o dado só bate em `boxes`).
- **As caixas do contrapeso** liam como um pilar de alvenaria parado no ar (as fiadas da parede da sala, sem nada que segurasse). Viraram uma peça
  feita e pendurada: as quatro paredes em **lajes inteiras** (a pedra do contrapeso, `M.mono`, no claro da cantaria, sem fiadas), um **esqueleto de
  ferro escuro** (cantoneiras em L nas quatro quinas, da boca à tampa; a cinta da boca, que já havia, e mais a do meio e a de cima, estas duas com
  rebites claros) e a **suspensão**: em dois pontos de cada lado, uma orelha de ferro na borda de cima e um tirante chato (ferro claro, para ler
  contra o teto escuro) que sobe fechando em V até uma **sela** de ferro que abraça a viga do poço (a chapa de baixo, as dos lados, os parafusos).
  De frente, dois ferros da caixa até a viga; de lado, o V. Um escorrido de ferrugem desce das cintas nas faces que se veem de quem chega. A X e a Y
  são **iguais em tudo** (nada diz qual é qual, nada aponta, nenhuma luz nelas). Tudo fica da boca para cima: a linha de vista até o cesto quando
  a ponte sobe não muda (só tapa mais, e só com a ponte no fundo, quando já não se vê nada). As cantoneiras saem 2,5 cm da pedra (dentro da folga
  da caixa do dado); os rebites só nas cintas de cima, acima de onde o dado chega (X a 3,1 m; Y a 4,8 m); os tirantes, a 35 cm ou mais da roda em z.
- **As rodas, que subiram:** conferidas da entrada, de baixo da ilha 1 e do alto da ilha 2: a roda assenta logo acima da tampa da caixa, e a caixa
  lê como pendurada embaixo da máquina do poço (o conjunto roda, caixa e viga se lê como uma coisa só). Não mexi.
- **O mastro:** já lia como forca de ferro (o braço e a mão-francesa). Ganhou o acabamento: o chapéu no alto (o mastro termina, não é cortado), a
  sapata onde ele encontra a cinta da laje e dois rebites na cinta. Tudo dentro das caixas do mastro e do braço. Não pus braçadeiras ao longo
  dele: anéis em alturas fixas leriam como marcas de nível (uma régua de quanto subir). **A colisão do mastro** (achada com
  `verify_colisao --sala 33 --resolvidas`, já vinha da refeita): com a ponte em cima, quem atravessava rente à beira da laje entrava 12 cm no
  mastro (ele não tinha retângulo do jogador). Ganhou um, que anda com a laje e só barra quem está nela; a ponte continua com 2,2 m livres entre
  os dois mastros da Z (andado com W no navegador, rente aos dois lados da X: o corpo desvia do mastro e segue até a ilha 1). O verificador da sala
  não anda nas lajes (queima e posiciona das ilhas): nada muda nele.
- **As pedras em cadeia:** sem mudança (PEQUENO e GRANDE pelo tamanho, todas da mesma pedra aferida, a mesma corda, o mesmo olhal): nenhuma corda da
  solução se destaca.
- **As pedras caídas:** a pilha de uma cadeia caía como um pilar perfeito (as pedras no prumo da corda). Agora cada pedra **assenta um pouco fora do
  prumo** (até 4,5 cm) **e girada** (até ±0,4 rad), fixo por pedra (o mesmo a cada queda; pendurada e caindo, no prumo). A caixa do dado e o
  retângulo da pedra caída acompanham (o quadrado que cobre a pedra girada); pendurada, os de sempre.

**Testado:** `npx tsc`, `verify_c2_levadicas` (OK), `verify_colisao --sala 33` e `--resolvidas` (zero buracos), `npm run verificar -- --tudo`.
No navegador (`?cap2=1`), PC 1280 × 720 e celular emulado 844 × 390 (com toque), sem erro de página: a solução inteira com ações do jogo (seis
arremessos de Fogo com a mira, das ilhas e da entrada; o dado de Peso posicionado no cesto Z, que sobe a Z; recolher, ela fica; o dado na placa):
aceita, a porta abre. Pelo arremesso, cada corda da solução se queima de onde se queimava (xa2 e xc3 da entrada, de um passo atrás da beira; ya2 e
yc1 do alto da ilha 1; ze1 e zd2 do alto da ilha 2). A recusa não foi refeita (nada do julgamento mudou).

**Para depois:** um sopro de pó no fundo quando a cadeia bate (o motor tem `puffs`, mas a sala não tem acesso a ele pelo `ctx`); a face da caixa
virada para o meio da sala fica na sombra (é o lado sem tocha, e assim deve ficar: ela é estrutura, o foco são as pontes e as pedras).

### 170.2. A s8 nova conferida pelo narrador (narrador, 06/12)

**A lei «IGUAL TODOS CONFIRMADO»** (`igual todos conf`, na parede do fundo): **fica como está.** Três símbolos, o verbo primeiro (IGUAL = pesar),
a marca no fim, nenhuma palavra desconhecida: TODOS e CONFIRMADO vêm do cap. 1, IGUAL da s2 (`verify_c2_vocabulario`: a s8 exige `igual, todos,
conf`, todas ensinadas antes). Não é frase nova: é a da porta do Móbile (s14, textos.md) e a 2ª linha da porta da Balança Grande (s18), com o
mesmo sentido (TODOS são as máquinas, cada uma IGUAL; não «tudo na mesma altura»). Aqui ela aparece primeiro, e a sala a ancora bem: as três
cartelas IGUAL das rodas são o que TODOS conta. É honesta com a armadilha da sala (a ponte em cima não é a ponte certa): diz o critério do
julgamento, como toda lei do capítulo, e não diz passar do ponto, cesto, caixa, corda nem volta. **Força para o Escrivão: 0** (concordo com o
enigmista: pesos, fogo e pontes da Casa); nenhum final empurrado. Uma nota para o enigmista, sem pedido de mudança: como a s8 vem antes, quem
chega à s14 já leu a frase com o sentido certo; lá ela não é exigida (acende sozinha), então a sala não fica mais fácil.

**A legenda** «A porta, lá no alto.» / «The door, way up there.» / «La puerta, allá arriba.» **fica**: diz o lugar (a sala sobe 6 m até a porta),
não ponte, contrapeso nem caixa. **O título dos autos VOLTAR** (`story/autos.ts`) **fica**: a Z ainda pede a volta à entrada (o dado no cesto
do nicho), a corrente dela ainda leva o olhar de volta à parede da entrada, onde o título está, e ele só se lê no cap. 5. O comentário de lá
ganhou a data da conferência. **Sem pensamento nem fala na sala:** o que saiu («A pedra ficou lá embaixo. Não volta sozinha.») explicava a
mecânica, e não entra nada no lugar; qualquer frase diante das pontes (sobre o que sobe, o que cai ou o que pesa) seria a dica. Nenhum texto
novo nos três idiomas.

**Documentos:** `docs/cap2/textos.md` ganhou a entrada da s8 (não tinha: nome, legenda, título, a lei, a força). O comentário da lei em
`c2levadicas.ts` deixou de dizer «do narrador revisar».

**As pendências da s7 (de §169.2), resolvidas:** o §169 dizia «na tela, a mesma»; agora diz «A Balança de Areia» (§164). Em `c2balancaacesa.ts`,
o cabeçalho já dizia SETE braseiros (o cenógrafo corrigiu na passada dele) e o bloco da moldura passou de «os quatro boatos» a «os cinco». Em
`docs/cap2/puzzles.md`, a ficha da s5 ganhou a linha do 2º relevo do E, e as menções ao E (a gramática do capítulo, as palavras da s7) citam a s5.


## 171. A sala 1 do capítulo 2 refeita: a grade também pesa (`?cap2=1`; enigmista, 07/12)

**O pedido.** Continuar a fila da régua (`docs/DIFICULDADE.md` §11.2, item 7, só a s1; a s2 numa sessão separada): refazer «A Placa» como a 1ª
introdução do Peso, alvo p1 ≤ 1/100 a provar: o corredor mostra a placa; a sala tem três grades e quatro placas, as correntes cruzadas e os postigos;
a última grade só se abre de um lugar que só se alcança pelo caminho certo. Justo e muito difícil (introdução, mas a curva não recomeça), nenhuma
dica de mecânica, o erro reseta a sala num momento claro de julgamento (ou dizer por que não há), sem repetir as outras salas do capítulo. A planta
(a caixa, as portas, nenhum furo), o corredor de 34 m, o Poço de Carga e a passagem 1→2 ficam. Sem vídeo. A régua inteira: `DIFICULDADE.md` §20. A
solução: `PUZZLES.md`, Sala 26.

**Por que as grades comuns não bastavam.** Com um dado só, que volta para a mão de qualquer lugar, a sala é só «onde está o jogador e onde está o
dado»: com três grades e quatro placas, no máximo ~30 estados. Uma busca exaustiva (scripts do enigmista, fora do repositório: as quatro formas de
ligar os compartimentos, o alcance de cada placa por qualquer conjunto de postigos, as ligações das correntes, com e sem uma grade que é contrapeso
de outra) mostrou que **nenhuma sala desse tipo tem armadilha com as quatro placas necessárias**, e que as de andarilho mais longo eram as de toda
placa ao alcance de todo lugar: trabalhosas, não difíceis. Faltava estado, e ele tinha de nascer de uma regra que já existe.

**A ideia: a grade também pesa (o par das soleiras cruzadas).** A placa afunda com o que pesa; a grade é de ferro. G1 e G3, fechadas, pisam cada uma
numa **soleira** (uma placa de ferro estreita no pé do arco, rente à ombreira), e a corrente da soleira de uma segura a OUTRA aberta. Então uma das
duas está sempre aberta e fica como o dado a deixou: o dado em Pd abre G1 (G3 desce e a soleira dela passa a segurar G1); o dado em Pc abre G3 (e
G1 desce). É a lição do corredor («recolhido o dado, a grade desce») que cai, à vista: o jogador recolhe e G1 não desce. As duas correntes das
soleiras cruzam em X no teto de A (as «correntes cruzadas» do pedido). E a última grade (G3) só se abre com proveito de dentro da galeria B: a placa
dela (Pc) se vê pela janela, do salão, mas dali ela FECHA G1; de A, ela não se alcança.

**A sala no jogo** (`src/scene/rooms/c2placa.ts`, reescrita; a arte de estilo do §123.2 ficou: verga e pilar, as vigas, a pedra molhada, as tochas
reposicionadas nos muros novos, o desgaste):
- **O bloco SALA** (JSON puro, lido pelo verificador): o salão, os três muros de dentro (o 1 em z -12 com G1 e a janela; o 2 em x 0,6 com G2; o 3 em z
  -18, até o teto, com G3), as grades (eixo, centro, arco, lado do nicho), a janela, o postigo, as cinco placas (a do corredor e Pa, Pb, Pc, Pd, com a
  grade que cada uma abre) e o par (G1 e G3, começando com G3 aberta).
- **O corredor** igual (GC, o nicho rebaixado, pC além da grade, a corrente). **Os muros do salão** num construtor só (`muro`): os trechos cheios, o
  arco com ombreiras e verga, o nicho do contrapeso recuado (ninguém entra), a janela (o peitoril, o lintel), a capa onde o muro não chega ao teto
  (os muros 1 e 2 têm 3,35 m: as correntes passam por cima).
- **G2 é a grade girada:** `makeGate` ganhou `axis: 'x'` (`pesoFisica.ts`): a mesma grade num muro longitudinal (o «ao longo» vira +z, o contrapeso
  pende para -x). Sem `axis`, tudo como antes (as caixas do dado, do contrapeso, do nicho, o retângulo e a orelha são os mesmos números).
- **A janela gradeada** (`makeJanela`, na sala): as barras e o postigo das grades, fixa; a mira só passa pelo postigo; a caixa do dado cobre o vão
  inteiro (por ela só se posiciona).
- **As soleiras:** a placa de ferro no pé do arco de G1 e de G3, que afunda 3 cm quando a grade está fechada; não é lugar de dado.
- **Sete correntes** que correm com o contrapeso: pC → GC; Pd → G1; a soleira de G3 → G1; a soleira de G1 → G3; Pc → G3; Pa → G2 (por cima do muro 2);
  Pb → G2. Alturas diferentes no teto (3,45 a 3,8 m) para não se tocarem; o X das soleiras no teto de A.
- **A frase** «PLACA ABRIR PORTA CONFIRMADO» sobre o arco do corredor e sobre o de G3 (no muro 3, de frente para A); em G3, PLACA acende com Pc ou com a
  soleira de G1 segurando (no começo, a frase de G3 está acesa: a grade está aberta).
- **A lógica:** `par` muda só quando o dado de Peso para numa placa de uma grade do par; G2 e GC só com o dado numa placa delas; resolvida (o jogador
  passou de G3 aberta), todas abrem (a volta livre). **Sem julgamento e sem recusa:** a sala é de espaço e não tem estado sem saída (provado), então
  não há o que a Casa recusar; o único «sim» é passar G3. O contrato do motor está lá (`recomecar`, `estado`: as placas em cima, G3 aberta, as
  outras fechadas, as frases apagadas): é o «Reiniciar a sala», e o `verify_recusa` passa a cobrir a sala.

**A régua (`tools/verify_c2_placa.mjs`, reescrito; LÊ o bloco SALA e as medidas do motor):** o alcance de cada placa refeito com o raio de verdade
(o olho a 1,6 m, 3,2 m, os muros, os arcos, só o postigo nas grades fechadas e na janela), com G1 ou com G3 aberta: exatamente o da ficha, com folga
(o que não se alcança fica a ≥ 0,17 m além; o que se alcança, ≥ 57% da placa de um lugar só); o dado de Peso não voa por cima de nada e bate no ferro;
pela grade aberta do par não há atalho. A sala como jogo (29 estados): a solução em 14 ações (11 no salão), única no essencial (as cinco colocações
na mesma ordem); 13 estados por que todo caminho passa; cada placa necessária; sem o par, não há saída; ninguém preso; os hábitos (o do corredor,
«a porta primeiro») giram sem sair; quem pensa pela metade fica preso. **A sorte:** o plano de 14 ações ao acaso sai 1 vez em ~104 mil; o andarilho
cego ~940 ações (~64 min, 8 vezes o pensar de ~8 min); «um por um» ~747 (~51 min, 6,3 vezes). **O elo mais fraco:** quem mapeia os 29 estados sem ler
as correntes, ~89 ações (~6 min); registrado: num espaço de ~30 estados mapear e pensar custam o mesmo, e mapear já pede tratar o par como estado. I
3, O 2, M 2, Inf 1, F 3: nota 11, faixa 3.

**Testado no navegador, com ações do jogo** (o posicionar pela mira do motor, o arremesso, o recolher, o andar com as teclas; no celular emulado,
844 × 390, toques nos botões POSICIONAR e ARREMESSAR/RECOLHER, 17 toques), PC (1280 × 720) e celular, sem erro de página: o corredor; o erro
tentador (Pc pela janela: G3 já aberta, G1 fechada e barrando); o dado arremessado na janela e em G2 bate e não passa; Pd (G1 sobe, G3 desce) e
recolhido G1 fica; o contrato da recusa no meio da montagem (o estado volta ao do começo); de A, Pc não se alcança; Pa, E → A → B, recolher, Pc (G3
sobe, G1 desce), recolher, Pb, B → A → S: resolvida e tudo aberto.

**Para os outros.**
- **[cenógrafo]** as soleiras (hoje uma chapa de ferro simples no pé do arco: ler como a placa que a grade pisa; talvez o pé de ferro da barra de fora
  mais grosso); as sete correntes no teto (o X das soleiras é o que se lê: luz nele, como no cruzamento antigo); a janela gradeada (peitoril e lintel de
  pedra lavrada); G2, a grade no muro longitudinal, e o nicho dela; a galeria B (comprida e estreita: uma tocha no fundo, Pb à vista pela janela); os
  muros 1 e 2 com a capa a 3,35 m. Conferir que a frase de G3 se lê de A. Nada do alcance pode mudar (o verificador mede).
- **[narrador]** nenhum texto novo: a frase é a de sempre, a legenda «A água pinga aqui.» continua abstrata, sem pensamento nem fala (qualquer frase
  sobre a grade que fica seria a dica). Força para o Escrivão: 0.
- **[sonoplasta]** o par: quando uma grade do par sobe, a outra desce e bate na soleira (hoje o `weightDown` da grade); um baque de ferro em ferro
  diferente, mais curto, ajudaria a ouvir que a soleira foi pisada.

### 171.1 · A arte de A Placa refeita (cenógrafo, 07/12)
**O todo.** Como primeiro salão do Peso, depois do corredor de 34 m, a sala funciona: de E se leem o muro com G1, a janela e, pelo arco, a frase de G3
acesa (a porta à vista). Faltava que as peças novas lessem como peças. Tudo está em `rooms/c2placa.ts`, sem tocar no bloco SALA, nas placas, nas
grades, nos postigos, nas correntes nem no alcance.
- **As soleiras:** uma chapa de ferro num caixilho chumbado no chão do arco, com quatro rebites e o vão escuro que aparece quando ela afunda. A **sapata**
  (o pé grosso das duas barras de fora) anda com a grade e pisa nela. Uma **guia** de ferro na quina da ombreira mostra por onde a corrente sai.
- **O X:** a **cruzeta** no cruzamento (a chapa no teto, a barra e um olhal em cada corrente), com os olhais de ferro gasto e claro. A tocha de A
  subiu para a altura do X, na mesma parede, e um brilho ocre fraco no teto vai até o cruzamento. As duas correntes recebem a mesma luz, e Pd e as
  soleiras ficam com a luz de antes. **Descartado:** um lampião pendurado no X. Visto de E pelo arco de G1, a chama ficava colada na frase de G3.
- **Os nichos de G1, G2 e G3:** o **poço do contrapeso** (um meio-fio em U de 0,46 m, com o fundo escuro). O nicho escuro do chão ao alto lia como
  porta. O contrapeso para a 0,7 m e passa por cima. Fica dentro do retângulo do nicho.
- **A janela:** ombreiras, lintel e peitoril grosso de pedra lavrada, com o peitoril gasto no meio. A saliência continua ±0,25, porque o raio
  íngreme do posicionar passa rente.
- **A galeria B:** a tocha do fundo foi para o muro do fundo. De E, pela janela, ela é o ponto de luz no fim de B, sobre Pb.
- **A frase de G3** se lê de A e de E, acesa e apagada (nenhuma chama nova perto dela). A cinta de ferro do pilar em S ganhou caixa do dado: era um
  buraco antigo do `verify_colisao --resolvidas`.
- **Testes:** `verify_c2_placa` OK; `npm run verificar` OK; `verify_colisao --sala 26` (e `--resolvidas`) sem buraco. A solução foi refeita no
  navegador, no PC e no celular, com as ações do jogo e andando com W pelos três arcos: resolvida.

## 172. A sala 2 do capítulo 2 refeita: a balança é chão (`?cap2=1`; enigmista, 07/12)

**O pedido.** O item 7 da lista da régua (`docs/DIFICULDADE.md` §11.2), a s2: a 1ª metade, solta, ensina a balança; a 2ª vira uma sala de espaço
em que os pratos grandes são o chão (a balança nivelada é a ponte) e é preciso escolher a ordem de pôr e recolher (plano ao acaso abaixo de 1 em 100).
**A ideia.** Quatro balanças grandes de pratos por cima (Roberval) sobre um fosso de 2,5 m: [prato][pilar][prato]. Nivelada, ponte; pendida, o prato
leve sobe 1,5 m e o pesado desce 1,5 m (pisar nele, ou recolher em cima dele, é cair: o escuro e a volta à entrada). Caem «não se pode estar na
balança quando ela pende» (o PILAR não mexe: é dele, e das ilhas, que se troca o dado de uma balança para outra) e «o prato a carregar é o que se
pisa» (C e D se nivelam pelo prato que fica para trás ou de lado). Não repete o par da s1 (não há estado guardado: só o dado e o jogador), nem a
catraca e o elevador da s3 e da s9 (subir junto com um prato não ajuda: provado).
**A medida que decidiu.** O alcance real do dado é largo: posicionar chega a 3,2 m na horizontal num prato erguido (o olho a 1,6, o prato a 1,5) e o
arremesso correndo rola até ~6 m. Com grades baixas, as primeiras plantas (buscas do enigmista, fora do repositório) caíam para 2 colocações. Ficaram
duas regras físicas: **grade do fundo ao teto** em todo lado de chão que dá para o fosso (o dado só passa pelas passagens) e o **curso de 1,5 m** (o
dado só para num prato erguido de perto). O verificador simula ~280 milhões de arremessos e o raio do posicionar com a geometria de verdade.
**Os números** (`tools/verify_c2_pratos.mjs`, ~65 s): 139 estados; a solução, 11 ações e 4 colocações (Ab, Ba, Ca, Da), única no essencial; sem
beco (de todo estado se sai sem cair); o plano de 11 ações ao acaso, 1 em ~4,6 bilhões; o andarilho, centenas de horas; quem mapeia tudo sem a conta,
~2 h (15 vezes o pensar de ~8 min); o hábito e a pressa não saem. I 2, O 2, M 2, Inf 1, F 3: nota 10, faixa 3. Sem julgamento, sem recusa: o
«Reiniciar a sala» (`recomecar`) põe as balanças no lugar. Testada no navegador, PC e celular (toques), com o erro e a solução.
**Para os outros.** **[cenógrafo]** a sala nova é o funcional legível: as grades do fosso ao teto (pesadas na tela; podem ficar mais ralas, o vão
entre barras abaixo do dado, 0,44 m, e mais leves de cor), o mecanismo de Roberval embaixo dos pratos (o travessão passa pelo pilar; as colunas),
as pedras presas legíveis de longe (o fosso está escuro: luz nos pratos), o muro norte, o G e a escada. Nada do alcance pode mudar (o verificador
mede: ilhas, pilares, pratos, curso e grades). **[narrador]** nenhum texto novo. **[sonoplasta]** o ferro do prato grande subindo e descendo (hoje o
`scaleSettle` das balancinhas).

### 172.1 · A arte de Os Quatro Pratos (cenógrafo, 07/12)
**O lugar:** a casa de pesagem da água da Cisterna. As balanças grandes são de ponte (o prato é chão, as pedras presas são a tara) e as balancinhas são a
bancada de aferir. Tudo em `rooms/c2pratos.ts`, sem tocar no bloco SALA, no curso, nas caixas das grades nem no alcance.
- **As grades:** uma barra a cada ~0,4 m (vão de ~0,33–0,36 m, menor que o dado), de ferro cinza-azulado de meio-tom, com montantes, rodapé,
  corrimão e trilho no teto. Abaixo do chão, as barras ficam só ao lado dos pratos. Não fazem sombra: as listras sujavam as pedras.
- **O mecanismo (igual nas quatro):** o travessão virou um braço de fenda, e o pino da coluna corre nela. O ângulo agora sai dos pinos (antes
  estava com o sinal trocado). O braço sai do pilar por uma boca de ferro, a coluna desce por um guia no fundo do fosso e há uma tampa do eixo no
  pilar. A chapa do prato perdeu a textura esticada, cujas listras de ferrugem liam como brasa.
- **A luz:** um lampião pálido sobre o eixo de cada balança (os quatro iguais, para que as pedras dos dois pratos se leiam por igual) e um quinto
  na bancada, a 2,4 m dos IGUAIS. Saíram as tochas das paredes do fosso, porque uma destacava Bb.
- **O muro norte e o G:** pedra no oco sob o G, ombreiras lavradas, verga a 3,12 m (acima do olho em prato erguido), soleira gasta e um corrimão na
  escada. Da borda, a boca do G é o ponto quente do fundo. **A 1ª metade:** faixa lavrada no chão da bancada, o mesmo desgaste diante das quatro.
  **A água:** a poça no fundo do fosso, sob a junta que pinga, e a marca da água no muro norte.
- **Testes:** `verify_c2_pratos`, `npm run verificar` e `verify_colisao --sala 27` (também `--resolvidas`) OK. A solução foi refeita no navegador,
  andando com W, no PC (teclas 2, G e E) e no celular (844×390; posicionar e recolher pelos ganchos).

## 173. A sala 5 do capítulo 2 refeita: o ditado (`?cap2=1`; enigmista, 07/12)

**O pedido.** O item 8 da lista da régua (`docs/DIFICULDADE.md` §11.2): três lousas viram uma, maior (4 × 4), sem «ACENDER N», sem cópia; as barras
encadeadas. Sem repetir as cordas e os braseiros pendurados da s7 nem o estado guardado no par de grades da s1.
**A medida que decidiu.** Sem «ACENDER N», uma palavra só numa lousa 4×4 vira «qual combinação?» à vista (quem copia acha na hora). Escrever
VÁRIAS palavras na mesma lousa dá o estado de graça (as pedras caídas ficam), mas as buscas (scripts do enigmista, fora do repositório; centenas de
milhares de lousas) mostraram um teto: num ditado de números, quem já entendeu as regras e só copia palavra por palavra acha em 2 a 10 montagens.
A dificuldade tinha de estar nas ideias, e a que faltava nasceu da regra que a sala já tinha («a linha do fundo é a de cima do glifo, a coluna da
esquerda é a de quem olha para lá»): com um quadro em cada parede, **cada palavra se lê de frente para a parede dela**.
**A sala.** O muro da G2 saiu; a G1 fica erguida (a antessala com a pedra de amostra e o 2º relevo do E, que ficam onde estavam); no salão, a lousa
4×4 (centro em z −14, passo 1,8 m) e três quadros de ardósia: TRÊS na parede da esquerda, CINCO no fundo (à esquerda da porta), TODOS na direita.
No teto, sete pedras sozinhas, a barra 5-10 e o X: a barra de baixo (9-12, a 2,1 m) pende da de cima (8-13, a 2,65 m, com a sela alta: caída, passa
por cima da outra) pelo elo, no cruzamento. A Casa lê a cada pouso do dado de Peso numa placa livre: a palavra ainda não lida que o chão for (em
qualquer janela 3×3, vista da parede dela) acende; senão, a recusa e o escuro, e tudo volta a pender. A ordem é livre (a do tamanho é a única que
fecha). A solução e o porquê: `PUZZLES.md`, sala 30.
**Os números** (`tools/verify_c2_lousa_pedra.mjs`): uma resposta só; lido como se vê da entrada, sem o elo, ou sem o dado embaixo da pedra
pendurada: nenhuma resposta; o TRÊS copiado como se vê se escreve de 5 jeitos, todos recusados; a isca (o TRÊS noutra janela) passa no TRÊS e no
CINCO e só morre no TODOS; p1 1 em ~3 × 10¹⁰; quem não lê os quadros ~7,6 h só na 1ª palavra; quem entendeu tudo e não planeja ~1,6 min (o elo mais
fraco, como o «quem mapeia» da s1). I 3 · O 2 · M 2 · Inf 1 · F 3 = 11, faixa 3. Testada no navegador, PC e celular (o erro com a recusa e a volta à
entrada; a solução até a porta); colisão sem buracos, resolvida e não.
**Para os outros.** **[cenógrafo]** o salão único é o funcional: as tochas e a umidade foram redistribuídas sem cuidado de arte; a antessala ficou
vazia (era a lousa 1); os quadros das paredes do lado; o X (a sela alta da barra de cima, que caída deve ler «por cima»; o elo curto no cruzamento,
que tem de se distinguir da corda de cima, separados pela barra); a grade G1 erguida para sempre (o contrapeso e a corrente continuam). Nada do que
pende pode mudar de casa nem de altura (o verificador mede o alcance do Fogo: o elo de 38,8 m² do salão, a corda de cima do X de 11,2 m², medidos da mão como o jogo; §173.1, «O alcance»). **[narrador]**
nenhum texto novo (a legenda «Cheira a ferrugem.» fica). **[sonoplasta]** opcional: o X caindo inteiro (duas barras, um baque duplo).

### 173.1 · A arte do ditado (cenógrafo, 07/12)
Tudo em `rooms/c2lousapedra.ts`, só arte e colisão: `LOUSA`, `G`, as casas, as alturas, as zonas das cordas, a mira, os tempos e os materiais exportados ficam como estavam.
- **Luz:** passou de 11 tochas iguais para 8 com função. Na antessala, duas em volta do relevo do E (que fica onde estava) e uma sobre o banco. No salão, um par
  a ±2,2 m de cada quadro dos lados, com a escrita a 1,75 m da chama; as da esquerda pegam no X. No fundo, uma para o CINCO. Entre a G1 e a lousa não
  há tocha: o umbral fica na penumbra e a lousa acesa puxa o olho. A grade sul ganha tocha de um lado só (a 1,8 m), para não ler como saída.
- **Água com causa:** o lado direito é o frio (o ar entra pela grade sul). Ali ficam a linha da umidade mais alta e os dois escorridos, um entre a G1 e a grade e
  outro no canto do fundo, junto da porta (as gotas do som foram junto). A esquerda, onde estão as tochas, fica seca.
- **Os quadros:** uma moldura de pedra lavrada em volta da ardósia, como numa estela, saliente 6 cm (2 cm à frente da escrita). A verga é mais funda e não há peitoril (para não virar prateleira).
  O tamanho, a altura e a escrita não mudaram.
- **O X:** a sela alta virou um **cavalete** (chapa, duas pernas em A, berço de bochechas). Entre a pedra e a barra de cima fica ar: pendurada, a barra lê
  «mais alta»; caída, passa nas pernas por cima da outra. O **elo** amarra num olhal por baixo da barra de cima, em vez de atravessá-la. Toda corda ganhou um nó
  sobre o olhal, da cor dela: mirar o elo clareia os dois nós dele, de barra a barra, e mirar a corda de cima clareia até o teto. As duas têm a mesma cor e
  a mesma grossura, então nada diz qual queimar.
- **A antessala:** do lado direito, o banco de pedra de quem espera ser chamado, com o chão gasto na frente. No muro da G1, à esquerda do arco, o cabide com três rolos
  de corda nova (a Casa refaz as que se queimam). Um caminho polido vai da entrada ao arco e até a lousa. A **G1 erguida para sempre** tem teias nos
  cantos de cima do arco.
- **Testes:** `verify_c2_lousa_pedra` OK; `npm run verificar` OK; `verify_colisao --sala 30` (e `--resolvidas`) sem buraco (o cabide ganhou caixa). Resolvida
  no navegador no PC e no celular com as ações do jogo. **Para o enigmista:** a corda de cima do X só pega de ~0,9 m, mirando alto (~3,7 m). Mirando no pé dela
  (o ponto do `rope(1)`) de 1,3 a 2,6 m, o arco do dado passa por baixo (pico a ~3,14 m). O `PUZZLES.md` diz «a ~1,5 m».
- **O alcance (enigmista, 07/12):** o arremesso ia ao ponto em que o olhar cruza a corda; mirando na corda que se vê (acima do nó), esse ponto ficava acima do que o Fogo alcança e o dado passava por baixo (o verificador media do pé do jogador e no pé da zona). Agora `fireAim` manda o dado ao ponto mais alto da corda que o arco alcança da mão, e a corda só clareia ao alcance (fora dele, o arremesso segue o olhar e não queima a outra). Medido no navegador: a corda de cima do X pega de 0,6 a 1,8 m (antes: só até ~0,9 m mirando na corda que se vê); o elo, de 0,3 a ~3,5 m (antes: ~3 m). O verificador mede agora como o jogo (a mão, a inclinação, a mira) e confere os números do motor; nenhuma altura nem peça mudou.

## 174. A sala 6 do capítulo 2 refeita: acender para gastar (`?cap2=1`; enigmista, 07/12)

**O pedido.** A parte da s6 do item 9 da lista da régua (`docs/DIFICULDADE.md` §11.2): duas gangorras a mais e duas ignições sem número na porta (de
144 para ~2300). Sem repetir as salas já refeitas (nem a janela de tempo da s16).
**A medida que decidiu.** Com FAZER, a ordem dos fogos não decide nada: todo par de pontos vizinhos de FAZER é linha, e as calhas de fora só têm de
descer para dentro (o fogo mostra na hora a que vazou). A porta passou a **DIZER** (2, 4, 5, 8; as linhas 2–4, 4–5, 4–8), que tem a coluna da
direita sem linha: ali a calha tem de se **gastar**, e quem a gasta é a ordem. Duas gangorras a mais davam respostas de **corrida** (dois fogos
entrando juntos no centro por calhas); a 3ª pedra (na 2–4) as fecha. Ficaram oito gangorras, três com pedra, e a canaleta fixa 4→8.
**A sala.** A porta só com DIZER e a cópia (saíram «ACENDER UM» e o soquete); embaixo da cópia, uma **placa**: o dado de Peso nela, com o fogo parado,
é o julgamento (o gesto do capítulo, a Lousa de Pedra o ensina logo antes). Acende-se quantos fogos quiser. Uma regra nova no `onLit` da sala: a
calha que está **virando** quando um braseiro dela pega se gasta se o dado está em cima; solta, espera assentar e decide (a ponta baixa acesa, gasta;
a alta, leva o fogo). Sem isso, segurar a que pende, soltar e acender logo depois era um atalho de reflexo. A `FireGrid` ganhou `feed` e `busy`.
**Os números** (`tools/verify_c2_gangorras.mjs`, ~8 s, o motor por eventos com qualquer hora entre os fogos e o dado segurando até duas calhas no meio da
corrida): uma resposta só (o 8 sozinho, depois o 5); nenhum fogo só fecha; o 5 antes do 8, o centro, «virar tudo», a coluna gasta do outro lado e
DIZER espelhado não fecham; as duas pedras da coluna e do centro são necessárias, e a canaleta fixa é o que tira a pressa; p1 1 em 2048 (1 em 115 488
com os nove braseiros); ao acaso ~10 h, o testador ideal ~7 h (34 vezes o pensar, ~12 min); o andarilho cego, nenhum acerto em três milhões de
ações; o elo mais fraco, quem já acertou as calhas e não sabe a ordem, ~5 min. I 3 · O 2 · M 2 · Inf 1 · F 3 = 11, faixa 3. Testada no navegador, PC
e celular (o erro com a recusa e a volta inteira ao começo; a solução até a porta); `verify_colisao --sala 31` sem buracos, resolvida e não.
**Para os outros.** **[cenógrafo]** as três calhas novas (4–5 com a pedra no 4, 2–5 e 4–7) e as pedras que mudaram de lugar (2–4 no 2, 5–8 no 8);
a 4–8 virou canaleta fixa; a placa embaixo da cópia (hoje a placa comum da Lousa de Pedra); a parede da porta sem frase nem soquete; no centro, cinco
bocas a 45° (a menor folga é 1 cm, como a 4–8 e a 5–8 de antes). Nada da REDE pode mudar (o verificador mede o alcance de cada ponta e as bocas).
**[narrador]** nenhum texto novo; decidir o título dos autos (`src/story/autos.ts` diz FAZER; a porta agora pede DIZER: «dizer era fazer», HISTORIA.md).
**[sonoplasta]** nada novo (a poça que queima e a placa já têm som).

### 174.1 As Gangorras refeitas: a arte (cenógrafo, 07/12)

Nada da REDE mudou: pontos, calhas, pedras, canaletas, alturas, placa, mirante, luz, tempos e colisão. A arte de §131.1 já servia às oito calhas.
- **Conferido, sem mudança:** as três calhas novas e as pedras nos lugares novos saem iguais às outras de `pesoGangorra.ts`; nenhuma se destaca. A
  4→8 é a mesma `makeFloorChannel` das outras fixas, com os chevrons do centro para o 8 (vista de cima e de perto). As cinco bocas do centro não
  se cruzam nem se tocam, nem as calhas nem os batentes. A parede da porta ficou sem restos da frase e do soquete.
- **O patamar de leitura (o único acréscimo):** a placa ficava solta no chão molhado do fundo. Agora assenta num pedaço da pedra seca da laje,
  com a mesma guia, que vai da placa ao pé da parede embaixo da cópia. Placa, cópia e laje passam a ler como um instrumento só. A placa continua a
  comum da Lousa de Pedra, para que o gesto se reconheça. São só faixas no chão em volta da placa (y 0,002 e 0,003), sem caixa nem `rect`.
- **Sem dica:** nenhuma luz, marca ou desgaste nova na grade. Ficou de fora um lampião sobre o centro, porque iluminaria a isca do «fogo no
  centro».
- **O que ficou para decidir:** do mirante, a 4→8 lê como uma faixa escura sem chevrons, porque fica no meio mais escuro da sala, longe das
  tochas e na sombra das calhas. A 6→7 e a 6→3, mais perto das tochas, mostram a seta. De perto, na frente da 7–8, a seta da 4→8 se lê. As saídas
  possíveis mexem em luz da grade inteira: subir as tochas dos lados ou pôr uma luz de cima.
- **Testes:** `verify_c2_gangorras` e `npm run verificar` ok; `verify_colisao --sala 31` sem buracos, também resolvida; a solução com o dado
  posto de verdade abriu a porta no PC e no celular.
- **A decisão (enigmista, 07/12): a seta da 4→8 basta de perto; nada muda.** A resposta obriga a descer até ela: o dado de Peso vai na ponta do 8
  da 7–8 e o 8 se acende ali, justamente onde a seta se lê. Do mirante lê-se a ligação (a faixa existe), e toda canaleta fixa tem mão desde o Fio de
  Fogo. Testei chevrons mais grossos e 3 vezes mais claros nas cinco fixas: as outras ficaram nítidas, a 4→8 não (cerca de 4 px de largura, no
  escuro, e a metade de longe atrás da 7–8). Só uma luz no centro resolveria, e ela daria a isca; voltei atrás. **O dado da mão no celular:** do meio
  do mirante, ele cobre o pé do 8 e a ponta do 8 da 7–8. Um passo para a direita (x ≈ +1,5) ou virar um pouco a cabeça limpa a vista. Só registro.

### 174.2 As Gangorras refeitas: o texto (narrador, 07/12)

- **O título dos autos fica FAZER** (`story/autos.ts`), com outro porquê. Antes repetia a porta; agora a porta pede DIZER e os autos registram
  FAZER: «dizer era fazer» (HISTORIA.md A), sem ninguém dizer, e os dois glifos diferem por uma linha (0–4 × 4–5). No mapa do caderno: FAZER (s6),
  DIZER (s15), ESCREVER (s16). DIZER já é da s15 (o critério da Lousa de Giz); ACENDER, FOGO e ORDEM já têm sala, e ORDEM entregaria a sala.
  Lê-se com os outros títulos (cap. 5). Não ajuda no puzzle: o modelo com a cópia é o DIZER da porta. Força 0 na escada E2.
- **A legenda fica** («Esse chão eu conheço.»): lembra o chão do Fio, não a lição dele; nada de calha, ordem ou gasto. **Sem pensamento nem fala**
  no lugar de «ACENDER UM» e do soquete. O erro é a recusa comum (§159).
- **FAZER perdeu o achado do cap. 2** (era o modelo da porta). Hoje só o segredo do Fio (cap. 1, opcional) o mostra; a linha nova em HISTORIA.md
  K2 pede um achado forte antes do cap. 5. Registrado em `docs/cap2/textos.md` (a seção da s6, nova) e `docs/cap2/puzzles.md` (os títulos).
- **Conferido pelo enigmista (07/12): FAZER e DIZER na mesma sala é justo.** O modelo é um só: o DIZER grande da porta, com a cópia e a placa ao
  lado (a máquina do julgamento). O FAZER pequeno, a giz, fica no alto da entrada, de costas para a grade, e é dos autos (a mão do Escrivão, como
  em toda sala). Quem copiar o FAZER escreve a linha 0–4 em vez da 4–5 e a Casa recusa, sem dica: é a mesma regra de copiar o modelo da porta.

## 175. A sala 13 do capítulo 2 refeita: o ponto certo que tem de sair (`?cap2=1`; enigmista, 07/12)

**O pedido.** A parte da s13 do item 9 da lista da régua (`docs/DIFICULDADE.md` §11.2): sem «ACENDER DOIS» e com uma 2ª roda (de 150 para ~1200).
**A medida que decidiu.** Só tirar «ACENDER DOIS» já dava ~1100 finais com uma resposta, mas quem lê o modelo achava testando em ~2,5 min: a ideia
era a mesma. A 2ª roda deu a ideia nova: um **GRANDE em cima da placa 1** (o ponto 1 parece já escrito) e o contrapeso dele, o **cesto Q, vazio, no
ar** em cima do canto 2. O dado é o último ponto e precisa de uma placa do glifo livre; o 5 e o 7 caem juntos (a barra), o 3 e o 4 não o cabem; sobra o
1, e **o ponto certo tem de sair** para o dado entrar. E o cesto Q só enche com a **pedra do canto 2** (a regra nova, do lugar: a pedra cai no que
estiver embaixo dela), que o hábito da s5 nunca queima. Com a 1ª roda parada no meio do curso o dado cabia embaixo do cesto A e a 2ª roda nem era
usada (5 respostas): o curso da 1ª ficou curto (o cesto em cima a 0,48 m).
**A sala.** Sem a frase e os soquetes no quadro (fica o modelo e a cópia). Em cima de cada placa pende uma coisa: pedras nos cantos 0, 6, 8 e 2 (esta
em cima do cesto Q), a barra 5-7, pequenas em cima do cesto A, do GRANDE do centro e do GRANDE da placa 1. A Casa lê a cada pouso do dado de Peso numa
placa livre (o julgamento, L3). A solução e o porquê: `PUZZLES.md`, sala 38.
**Os números** (`tools/verify_c2_lousa_giz.mjs`, que lê o bloco `SALA`): uma resposta entre 2208 finais; cada peça é necessária (o IGUAL que fica, o
curso curto, a placa livre, as três cordas, o GRANDE da placa 1, o PEQUENO do cesto A, o giz); o hábito de nunca queimar um canto e o ponto 1 «já
escrito» não têm resposta; p1 1 em 2208; ao acaso ~12,7 h; quem não lê o modelo ~1,6 h (6,7 vezes o pensar, ~14 min); o andarilho cego ~1000 h por
acerto; quem lê o modelo e testa sem planejar ~34 min; o elo mais fraco, quem já entendeu as duas rodas e só não faz a conta das massas, ~6,5 min.
I 3 · O 2 · M 2 · Inf 1 · F 3 = 11, faixa 3. Testada no navegador, PC e celular, com as ações do jogo (o erro com a recusa e a volta inteira ao
começo; a solução até a porta); `verify_colisao --sala 38` sem buracos, resolvida e não.
**Para os outros.** **[cenógrafo]** a 2ª roda inteira é o funcional (o garfo, o disco, o IGUAL, a corrente; o GRANDE da placa 1; o cesto Q de 1,1 m
com a alça baixa, que tem de ler «no ar» e vazio de baixo, e não pode parecer que encosta na placa 2 quando desce a 0,37 m); a 1ª roda com o curso
curto (o GRANDE do centro sobe só 0,41 m); as pequenas novas em cima dos dois GRANDES e a pedra do canto 2, deslocadas da corrente, criaram vigas
a mais na trave (juntar); as pedras da grade pesam como um GRANDE (hoje 0,3 m de altura: devem ler GRANDES); o quadro sem a frase e os soquetes.
Nada pode mudar de casa nem de altura sem o verificador (ele mede o alcance do Fogo, a mira do dado embaixo do GRANDE erguido e a folga do cesto Q).
**[narrador]** nenhum texto novo; a legenda «Pó branco em tudo.» e o título dos autos (MENOS) continuam servindo. **[sonoplasta]** nada novo.

### 175.1 A Lousa de Giz refeita: a arte (cenógrafo, 07/12)

Nada mudou de casa nem de altura de pendurar: as placas, as cordas, as massas, os cursos, as caixas dos cestos e do GRANDE, o giz e o quadro são os de §175.
- **As pedras da grade leem GRANDES:** `pedra.h` de 0,3 para 0,4 m (o GRANDE é 0,44 × 0,4): pesam 2 e agora têm a cara do 2. O pé continua a 2,3 m;
  a corda começa 10 cm mais alto, e o verificador remediu o alcance (as dos cantos 0, 6 e 8 queimam de 100% dos lugares a até 3 m, a barra de 97%).
- **A trave:** uma viga em I por fileira e a da barra (eram sete, três a 9 e 26 cm uma da outra). As cordas deslocadas pendem de uma **orelha** de ferro
  chato presa na aba da viga da fileira por um grampo; cada roda pende de um **cabeçote** (a travessa curta em que as duas chapas do garfo se aparafusam).
- **Os cestos (os dois iguais, para nenhum se destacar):** o fundo virou **grelha** (aro e barras chatas a ~14 cm; a caixa do fundo continua inteira, o
  dado e as pedras assentam nela). Vazio e no ar, vê-se através dele; descido, vê-se a placa lá embaixo. Uma **sombra pontilhada** na placa embaixo de
  cada cesto, mais escura e justa quanto mais perto, nunca maior que a placa. O cesto **balança** (até ~1°) enquanto a roda o leva e se acalma parado
  no ar; pousado, para na hora: o A, que pousa na placa 3, fica quieto; o Q, que nunca encosta, é o que se vê balançar depois de descer.
- **O quadro:** a ardósia já se ajusta ao modelo e à cópia; de propósito, nada de peitoril nem calha de giz embaixo (leria como soquete frio).
- **Limite honesto:** do olho (1,6 m), a folga de 0,30 m do cesto Q descido ainda é sutil de longe (a placa de 0,9 m fica toda embaixo do cesto de 1,1 m).
  Se precisar ler sem dúvida, a proposta é do enigmista: o Q parar mais alto (fundo a ~0,6 m, um curso menor), conferido pelo verificador.
Testes: `verify_c2_lousa_giz` OK; `verify_colisao --sala 38` com e sem `--resolvidas`, zero buracos; a passada inteira com as ações do jogo (o erro
com a recusa e a volta ao começo, depois a solução até a porta) no PC 1280 × 720 e no celular deitado 844 × 390.
**A folga do cesto Q (enigmista, 07/12):** aceita. O curso da 2ª roda caiu de 0,93 para 0,74 m (`roda2.curso`; o alto, `ar` 1,3, não mudou): o Q descido para com o
fundo a 0,56 m (0,49 m acima da placa 2, era 0,30) e o GRANDE da placa 1 erguido fica com o pé a 0,81 m (era 1,0; o dado de 0,44 ainda cabe com 0,30 de folga). A lógica não
depende da altura: a mesma resposta única entre 2208 finais, os mesmos custos; o dado na placa 1 de 303 lugares, a cruz de 128; o verificador agora exige o fundo do Q ≥ 0,5 m.

## 176. A sala 14 do capítulo 2 subida: o funil pendurado (`?cap2=1`; enigmista, 07/12)

**O pedido.** A parte da s14 do item 9 da lista da régua (`docs/DIFICULDADE.md` §11.2): o número do funil livre (0 a 5) e um 2º funil no Q (de 192
para ~2300). Sem repetir as salas já refeitas.
**A medida que decidiu.** Um 2º funil DE FORA (no pedestal) que despeja no Q só soma uma incógnita: medido na busca, toda montagem com resposta única
punha o dado no R e era conta, sem ideia nova. A ideia veio do que a sala já ensinava (o que pende do prato já pesa): o funil de número livre, com
**cinco pequenos, fica pendurado no Q** (um poste preso na borda do prato) e **verte no R**. Os cinco pesam no Q desde o começo, e COLOCAR deste
funil não põe peso: **muda de lugar** (sai do Q, entra no R; as duas vigas sentem). O do pedestal ficou com três; o P com um PEQUENO, o Q com dois
GRANDES e uma pedra de baixo nova (a 5ª corda), o R vazio. A conta empurra o dado para o prato **mais leve** (o P) e pede que uma pedra de baixo
saia (a do Q) e a outra fique (a do R). Quem conta o funil pendurado como o do pedestal não acha resposta: o P só tem ímpares e o Q, na conta dele, só
pares.
**A sala.** A ordem do funil pendurado numa **laje presa na frente da trave** (do prédio), entre os braços das cordas de cima do Q e do R, logo atrás e
acima do funil, sem soquete (acende-se mirando). O funil fica baixo (o alto a 1,69 m) para a laje se ler e se escrever por cima dele; a pilha dele no
R é de duas camadas. A estela, o pedestal, a demonstração, o furo e a planta não mudaram. A solução e o porquê: `PUZZLES.md`, sala 39.
**Os números** (`tools/verify_c2_movel.mjs`, que lê o bloco `SALA`): uma resposta entre 2304; os dois funis, o Fogo e as cordas necessários; as
leituras erradas (o funil fora da conta, as pedras de baixo esquecidas, o que cai «some», IGUAL TODOS como três pratos iguais, o dado no R, queimar
tudo, TODOS) sem resposta ou sem a certa; p1 1 em 2304; ao acaso ~11,8 h; o andarilho cego ~23,6 h; quem pensa ~15 min (48 vezes); o elo mais fraco,
quem faz só a viga de baixo e testa o R, ~5 min. I 3 · O 2 · M 2 · Inf 2 · F 3 = 12, faixa 3. A porta «IGUAL TODOS CONFIRMADO» continua acendendo
sozinha no certo (não se exige; na s8 a mesma frase é exigida). Testada no navegador, PC e celular (o erro com a recusa e a volta inteira ao começo;
a solução até a porta); `verify_colisao --sala 39` sem buracos, resolvida e não.
**Para os outros.** **[cenógrafo]** o funil pendurado é o funcional: o poste, o braço até a borda do Q e a mão-francesa têm de ler «peça do prato»
(o mesmo ferro e os rebites do braço da pedra de baixo do R) e nada pode ligar o funil à trave nem à laje (o vão de 14 cm até a laje e de 11 cm até
o pé dela tem de se ver de frente); a laje e as duas cintas de ferro; a pedra de baixo nova do Q; o P com um PEQUENO e o Q com dois GRANDES. O
mecanismo nunca se mexe à vista com a L2, por isso o funil e o poste estão no lote estático; se a arte quiser que andem com o Q, conferir com o
verificador. Nada muda de lugar sem o verificador (ele mede o alcance das cordas e da laje, a visada da casa, as correntes e a pilha). **[narrador]**
nenhum texto novo (a legenda «Daqui de cima, parece brinquedo.» continua servindo). **[sonoplasta]** nada novo (o funil pendurado usa os sons do outro).

### 176.1. A arte da s14 subida: o funil é do prato, a laje é do prédio (cenógrafo, 07/12)
**O funil pendurado** (`rooms/c2movel.ts`, o bloco do `fQ`): o poste e o braço agora têm o desenho e o ferro do braço da pedra de baixo, sem ler
mais forte que ele. A braçadeira clara abraça a borda da direita do Q (por cima e pela face de fora, com os dois rebites escuros). Dela sai o braço
curto, escuro com a borda clara por cima, e o poste o atravessa: o colar em cima, a porca embaixo. No alto, outro colar embaixo da mesa, e a mesa
ganhou a aba clara na frente. A mão-francesa tem uma chapa rebitada em cada ponta. Nada sai para trás nem para cima.
**A laje e as cintas** (o bloco da `ordemQ`): as duas cintas saíram de cima dos glifos (ficavam a 12 cm das pontas, por cima de COLOCAR e de
CONFIRMADO). Agora cada uma é um estribo do prédio na quina da laje: o gancho pega por cima da aba da trave e desce por trás dela, o lado corre
pela ponta da laje com a cantoneira estreita na frente (a 1 cm da frase) e a sapata curta segura o pé. As sapatas não chegam em cima do funil:
antes, as cintas desciam 4 cm abaixo do pé da laje, e o vão de 11 cm caía para 7 em cima da ponta esquerda dele.
**Intocado:** nenhuma peça mudou de lugar, de altura nem de peso. O funil e o poste continuam no lote estático (não andam com o Q). As caixas são
as mesmas, mais uma pequena na braçadeira e no braço. A pedra de baixo do Q, o PEQUENO do P e os GRANDES do Q já usam o desenho do §141.1 (a
sapata e o estribo) e ficaram como estavam. Também não mexi nas cordas, nos lampiões nem no furo.
**Testes:** `verify_c2_movel` ok; `verify_colisao --sala 39`, normal e `--resolvidas`, sem buracos. No navegador, no PC, a solução inteira com as
ações do jogo (as três cordas, QUATRO na laje, DOIS na estela, o dado no P) chegou ao certo e a porta abriu; o celular, uma captura do lugar de
leitura. De frente, o vão entre o funil e o pé da laje se lê como uma faixa escura.

## 177. A sala 12 do capítulo 2 subida: a frase cumprida em sequência (`?cap2=1`; enigmista, 07/12)

**O pedido.** O item 10 da lista da régua (`docs/DIFICULDADE.md` §11.2): dois nomes repetidos (só se ergue depois de mudar o mundo para o nome ter
um sentido só) e uma 2ª casa no PEGAR (de 420 para ~3000 escritas).
**A ideia.** A ordem ganhou a 3ª casa («PEGAR PEDRA ▢ E PEDRA ▢ E PEDRA ▢ CONFIRMADO») e a Casa a cumpre **casa por casa, na ordem da frase: a pedra
que ela já pegou não responde mais**. O mundo que muda é o da própria frase: no prato, PEQUENO «UM», GRANDE «CINCO», GRANDE «UM», GRANDE «CINCO»,
PEQUENO «TRÊS». Só TRÊS nomeia uma pedra no começo; depois dela, PEQUENO nomeia uma só (a pequena UM); depois dela, UM nomeia uma só (a grande).
Caem duas hipóteses que a s7, a demonstração e a Lacuna antiga deixaram («a palavra que nomeia duas nunca vale»; «um nome repetido nunca vale»). O
2º nome repetido é o que nada separa (os dois CINCO, o mesmo nome e o mesmo tamanho): ficam, e são a conta (8 − 4 = 2 + 2). À direita, uma 2ª pedra
em corda, GRANDE; a PEQUENA virou a isca (queimar as duas passa do ponto). A busca provou que, com cinco pedras e três casas, os dois nomes
repetidos não podem ser os dois separáveis (separar cada um pede duas tomadas: seriam quatro casas).
**A ordem inteira, ou nada (L2).** Com a leitura de antes (cada casa erguia a sua pedra, ou apagava o seu giz, na hora em que a luz passava),
acender de graça e guardar casa por casa o que subiu achava a ordem em ~9 acendimentos (~2 min): um «não» parcial a cada casa, o que a L2 já tirou
das salas de ordem do Fogo (§159). Agora a luz corre até o fim e só então a Casa cumpre: se toda casa nomeia exatamente uma das que sobram, os
ganchos pegam as pedras uma por uma (cada casa doura quando a sua sobe); senão, nada sobe e o giz das três casas some, sem dizer qual falhou. Uma
casa vazia também recusa (a frase não está inteira). A demonstração continua igual (uma casa, o PEQUENO velho).
**Os números** (`tools/verify_c2_lacuna.mjs`, que lê o bloco `SALA`): uma resposta entre 21 952 tentativas, montada por uma escrita só (TRÊS,
PEQUENO, UM); só uma das 2744 escritas se cumpre; a leitura antiga não cumpre nenhuma; o número como peso, os nomes das GRANDES e as outras cinco
ordens fecham; cada peça muda a resposta (sem a corda da GRANDE, nenhuma; a TRÊS grande, a ordem deixa de importar; um CINCO chamado QUATRO, cinco
respostas). p1 1 em 21 952; ao acaso ~97 h; quem não lê e acende de graça até a ordem se cumprir ~6,4 h (25 vezes o pensar, ~15 min); o andarilho
cego, milhares de horas; o elo mais fraco, quem copia as cinco palavras que vê e acende ao acaso, ~22 min (1,5 vezes). TRÊS, PEQUENO e UM à mão leem
certo em 99,7% a 100%. I 3 · O 2 · M 2 · Inf 1 · F 3 = 11, faixa 3. Testada no navegador, PC e celular (a ordem errada que não se cumpre; o erro
julgado com as duas cordas, a recusa e a volta ao começo; a solução até a porta); `verify_colisao --sala 37` sem buracos, resolvida e não.
**Um risco que fica:** sem o «não» por casa, um glifo mal lido (raro: ≤ 0,3% por glifo com a mão apressada) faz a ideia certa falhar sem dizer onde.
**Para os outros.** **[cenógrafo]** a estela ficou 1,8 m mais larga (a 3ª casa; conferir se o lampião do meio ilumina bem a casa 1, a 3 e o
soquete); a 2ª pedra em corda (GRANDE) por cima do prato da direita e o olhal dela na viga; três GRANDES e duas pequenas na fila, 9 cm entre
elas; a recusa da ordem apaga as três casas de uma vez (um pó por casa); os dois UM e os dois CINCO têm o mesmo número talhado (se a arte quiser
desgastá-los diferente, sem tocar no número). **[narrador]** nenhum texto novo; se quiser, anotar no `LINGUA.md` a leitura em sequência («PEGAR PEDRA
TRÊS E PEDRA PEQUENO»: a pequena do que sobra). A q12 (CRIME) não muda. **[sonoplasta]** nada novo (o pó do boato e as correntes, uma por pedra).

### 177.1. A arte da Lacuna subida: dois lampiões, o grampo e o nó das cordas (cenógrafo, 07/12)

Nada do puzzle mudou: o bloco `SALA`, as pedras, os nomes, as cordas (a mesma espessura, a mesma cor, o mesmo lugar), a estela, as casas e o
soquete ficaram como o enigmista deixou (`verify_c2_lacuna` ok; `verify_colisao --sala 37`, resolvida e não, sem buracos).
- **A luz da estela:** com a 3ª casa a frase tem 5,7 m; o lampião único, no meio, deixava a casa 3 com ~40% da luz da casa 2 e o soquete na
  penumbra. Agora são **dois lampiões iguais**, simétricos em volta do meio da frase (x da frase ± 1,875 m, a mesma altura e o mesmo quente pálido,
  15 cada em vez de 20): o da esquerda pende do **estribo da rachadura** da viga do meio e alcança o soquete e a casa 1; o da direita fica **no
  meio das duas cordas** (o x do prato da direita), para nenhuma das duas pedras penduradas pegar mais luz que a outra. As três casas ficam entre
  80% e 100% uma da outra; na captura da leitura, a região do soquete e de PEGAR PEDRA passou de 36 para 46 de brilho. Balançam fora de fase.
- **As cordas:** o olhal da viga, que era uma caixinha, virou um **grampo** de ferro abraçando a aba de baixo da viga em I (chapa, orelhas,
  parafusos) com a **argola** por onde a corda sobe; no olhal da pedra, um **nó** com a ponta solta, no material da corda (queima e escurece junto
  e cai com a pedra). Os dois iguais: nenhuma corda se destaca. O grampo ganhou a caixa do dado.
- **A fila de 3 GRANDES e 2 pequenas** (9 cm) e **a recusa que apaga as três casas** (um pó por casa, ao mesmo tempo) foram conferidas no jogo e
  ficaram como estão. **Os dois CINCO e os dois UM não ganharam desgaste diferente:** o puzzle diz que nada separa os dois CINCO, e uma marca na
  pedra seria uma pista falsa de que algo separa.
- A sombra de contato no pé da estela e o caminho gasto na frente dela acompanham a largura nova (até o soquete).

## 178. A sala 3 do capítulo 2 subida: parar o elevador no meio (`?cap2=1`; enigmista, 07/12)

Pedido (`docs/DIFICULDADE.md` §11.2, item 11): «a placa da porta do lado de baixo, alcançável só de dentro do elevador DESCENDO». **Ao pé da letra
não fecha** (provado no verificador): com um PEQUENO só no elevador, ele só fica embaixo com o dado dentro, e quem está nele nunca tem o dado na mão
ali; recolhido, ele já sobe (sobraria pôr o dado na placa no primeiro segundo da subida: execução, não ideia). **A menor mudança que chega lá:**
um 2º PEQUENO no elevador (a roda B fica IGUAL, como a A) e a placa num vão a meia altura do poço. A regra que já existia («IGUAL, fica onde está»)
vale em qualquer altura: recolhido o dado com o elevador andando, ele PARA. É assim, e só assim, que se chega à placa.
- **A sala:** o píer, o cesto, a mureta, a p19 e a porta não mudaram. Novo: dois PEQUENOS no elevador; a cartela IGUAL também na roda B; a corrente B a
  0,6 m/s (a parada tem ~1,2 s); a placa saiu do patamar para o vão de um banco de pedra na borda oeste dele (aberto só para dentro do poço; o
  peitoril, de 1,5 m, é fundo para o dado que entra rolando não chegar ao degrau da placa); uma lâmina de mira invisível sobre a placa (soquete: de
  longe e quase rente, a mira raspava a moldura); a porta fica aberta depois que a placa afunda, e a sala conta como resolvida quando o jogador chega
  ao patamar (as perguntas do dado não o param no meio do poço); `recomecar()` e `estado()` (sala de espaço: sem beco e sem julgamento).
- **A solução:** cesto, recolher (o píer fica); da ponta do píer, o dado no elevador, recolher (ele fica embaixo); pela ilha e pela laje B até o
  elevador; de dentro, o dado na laje B (ele sobe) e recolher quando o vão passa pelo olho (ele para); a placa; recolher; o dado na laje B de novo
  (ou descer antes com o dado aos pés): o patamar. Nove ações com o dado, ~1 min de mão.
- **A prova (`verify_c2_contrapeso`, ~2,5 a 6 min):** uma solução só; a placa só de dentro do elevador parado entre -1,75 e -1,0 (em cima, a coluna
  tampa; embaixo, acima do olho; da ponta do píer e da entrada, nem arremessando, com o píer ou o elevador parados em qualquer altura); sem o 2º
  pequeno, sem a parada, sem a porta que fica aberta ou sem a carona, sem saída; ninguém preso (148 estados). Plano ao acaso 1 em ~127 mil;
  andarilho ~4,4 h, um por um ~2,8 h, quem mapeia ~56 min, contra ~15 min de pensar. **Nota 3 2 2 2 3 = 12, faixa 3** (era 10, faixa 2).
- **No navegador (PC e celular, 5404):** a solução inteira com ações de verdade (a parada a -1,4, a placa, a porta, a subida); os erros (a placa de
  baixo e de cima, recolher dentro); o recomeçar volta ao começo; `verify_colisao --sala 28` (e `--resolvidas`) sem buracos.
- **Para os outros.** **[cenógrafo]** o banco e o vão (forma, desgaste; hoje são blocos lisos) e, sobretudo, **luz dentro do vão**: do elevador
  parado, a placa é uma faixa fina e escura no fundo (no celular, ~20 px); os dois pequenos no elevador e a cartela IGUAL da roda B (posição e tamanho
  provisórios). **[narrador]** nenhum texto novo. **[s9]** a lição «recolher de dentro e subir» não vem mais da s3 (aqui, recolher não move nada);
  a «esc» da s15 (o dado no cesto, a laje sobe com o jogador) agora repete a s3, como a ficha dela diz.

### 178.1. A arte do vão da placa: a janela no poço, a lamparina, o banco, os dois pequenos e a cartela de duas faces (cenógrafo, 07/12)

Nada do puzzle mudou: `G`, as caixas e os retângulos do banco, do vão, do peitoril e do degrau (agora postos à parte, por `solid`, com as mesmas
medidas), a placa, a lâmina de mira, a velocidade 0,6, as massas e as caixas dos dois pequenos (o mesmo tamanho e o mesmo lugar). Nada avança da
face do poço (x 14,5) para dentro: a cabine passa rente.
- **A luz dentro do vão:** uma **lamparina de barro** num nicho pequeno cavado na parede do fundo, no canto norte (fora do eixo da placa). A luz
  (4,2; alcance 1,7 m) fica 12 cm à frente da chama, por cima da quina de trás da placa, e **abaixo do chão do patamar** (y -0,02): uma luz sem
  sombra atravessa pedra, e acima de 0 ela clareava o chão do patamar em volta do banco, um brilho sem causa que ainda contaria onde a placa está.
  Assim ela só acende o vão: da parada (piso a -1,4) a placa é uma faixa clara sobre o degrau, na frente do fundo iluminado (antes, uma faixa escura
  no escuro); no celular também se lê. A chama quase não treme (sem pulsar), o brilho no ar é pequeno e a cor é um quente PÁLIDO (o laranja forte
  virava pontos vermelhos na placa e na fuligem, que liam como brasa). Mirar no nicho da lamparina é como mirar na parede do fundo: uma lâmina
  invisível na boca dele (o dado cai na placa, como já caía da parede). Da parada alta (-1,1) a verga tampa a placa, como antes: é a geometria.
- **A janela, vista do poço:** a cantaria do poço continua por baixo; em volta do vão, pedra lavrada: o **peitoril de uma pedra só**, mais largo que
  o vão (30 cm para cada lado; o trilho norte corre por cima dele), as ombreiras até o chão do patamar e a verga. A **fuligem** da lamparina sobe no
  fundo, corre pelo teto do vão até o meio e sai pela boca, sujando a face da verga. A beirada do peitoril é **gasta** (onde se apoia a mão de dentro
  do elevador).
- **O banco, visto do patamar:** o **assento** é uma laje de 11 cm que sai 2,5 cm para fora do banco (norte, sul, leste), com a sombra embaixo e a
  do pé no chão; o assento gasto no meio (quem espera o elevador senta ali). Nenhum furo: do patamar não se vê a placa.
- **Os dois pequenos:** o alto chanfrado em degrau (pedra lavrada de peso, não um cubo) e um parafuso em cada orelha da sapata. Uma cinta de ferro
  por cima foi testada e saiu: fazia deles dois pacotes amarrados.
- **A cartela IGUAL da roda B:** maior (0,56 × 0,46, o glifo 0,25) e talhada nas **duas faces**, presa ao garfo por braçadeiras. A roda B se vê dos
  dois lados, e a face sul, a única, ficava de costas para a ponta do píer e para o elevador, de onde se vê o elevador ficar; agora a face norte se
  lê da ponta do píer (acesa quando a catraca segura). Da entrada a roda B fica de perfil (como antes); a face sul, do pé, é pequena e alta. O pé da
  cartela a 2,66 m, fora do alcance do dado.
- **Para o enigmista decidir:** com o elevador lá embaixo, a lamparina se vê do pé do poço (uma janela acesa a meia altura). O vão escuro já se via
  dali; agora ele chama mais o olho. Se isso entregar demais, dá para esconder a chama de baixo com um ressalto na boca do nicho (a luz no vão fica).
- **Nota (cenógrafo, 07/12): o ressalto e o lampião pálido.** (1) A boca do nicho da lamparina ganhou um **ressalto** de pedra lavrada, 10 cm acima
  do piso dele e por dentro da parede do fundo (nada avança para o vão); o nicho ficou 4 cm mais fundo e a lamparina foi para trás do ressalto, com
  a chama e o brilho abaixo da beirada dele, que tem fuligem por cima (a chama lambe a pedra). De quem olha de baixo (do pé, do elevador lá embaixo)
  e da parada, a chama não aparece (prova: com a luz do vão apagada, não sobra nada aceso no vão). A luz do vão não mudou; da parada (-1,4) a placa
  se lê como antes, no PC e no celular. **Fica para decidir:** do pé, o vão ainda se lê aceso, porque o claro vem da LUZ, a 12 cm da parede do fundo
  (a mancha que estoura é a pedra, não a chama). Para apagar a «janela acesa» de baixo, a luz teria de mudar (afastá-la do fundo ou enfraquecê-la),
  e a placa precisa de nova conferência no celular. (2) O **lampião sobre o elevador** passou do laranja forte (0xffa048, 30) a um quente pálido,
  a cor da lamparina (0xffc890, 28; o vidro e o brilho também): o teto em volta do gancho já não tem a mancha vermelha. A altura não mudou; o claro
  no elevador e nos dois pequenos ficou o mesmo (medido nas capturas, dentro de ±5%, que é o quanto a chama varia). Nada do puzzle mudou.
  **Decidido (07/12): a «janela acesa» vista de baixo fica.** Ela mostra ONDE (o objetivo à vista, como pede a regra do mapa: «uma janela mostra
  o objetivo»), não COMO: a ideia da sala é parar o elevador no meio, e isso a luz não conta. O vão escuro já se via dali; mexer na luz pioraria a
  leitura da placa no celular.

## 179. A sala 9 do capítulo 2 vira passagem: a gaiola sobe pela manivela (`?cap2=1`; enigmista, 07/12)

**O pedido.** O item 12 da lista da régua (`docs/DIFICULDADE.md` §11.2): a gaiola sobe pela manivela (passagem sem puzzle obrigatório); o puzzle da
gaiola vira segredo, pela lei.
**A passagem** (`rooms/c2elevador.ts`, só a lógica da manivela). A manivela de cada andar (patamar e alto, a mesma de antes), com tudo parado e o dado
fora das peças: **de fora, chama a gaiola a este andar; de dentro dela, parada ali, a leva ao outro andar com o jogador.** Rodar sempre repõe as
pedras nas cordas. O alcance dela passou de 1,6 m para 2,5 m (`SALA.manivela.r`): toda a faixa da porta da gaiola, por dentro, e 67% do piso. Do
começo: subir, rodar (a gaiola vem, ~8 s), entrar, rodar (sobe, ~8 s); ~30 s ao todo. A gaiola começa lá em cima, como antes (é o começo do caminho sem a
manivela). O `skip` (sala resolvida) deixa a gaiola no patamar com as duas pedras: antes mostrava a corda do PEQUENO queimada, a resposta do segredo.
Um conserto na queda: na gaiola que desce a 1,2 m/s, com o quadro lento, a sala achava que quem estava dentro caía (a volta à entrada); quem está na
gaiola, até 30 cm acima do piso dela, conta como de pé.
**A prova** (`tools/verify_c2_elevador.mjs`, OK): de todos os 46 estados alcançáveis (com o fogo, o peso, a manivela e a gaiola parada no meio do poço
pelo IGUAL), o alto e o patamar se alcançam só andando, recolhendo e rodando (no máximo 5 ações); sem a manivela, do começo, toda 1ª chegada ao alto
é pelo k2 e só ele (a armadilha do GRANDE fecha); o alcance da manivela, de dentro e de fora.
**O segredo: o que falta (decisões do Pedro).**
- **A recompensa.** O caminho sem a manivela não leva a lugar nenhum que a manivela não leve, e não há folha nem gema livre no capítulo (as três gemas
  e as sete folhas têm lugar; a p22 é do Museu). Sem recompensa, ele é só o jeito antigo de subir, que continua funcionando. Nada foi inventado.
- **A régua.** Ele **não cumpre a L1 dos segredos**: três queimas possíveis (1 em 3), o testador ~1 min contra ~1 min de pensar; I 1 · O 1 · F 0.
  É fácil demais para ser segredo. Para virar um de verdade, ele precisa de um lugar que só o peso alcança: a manivela só leva de um andar ao outro,
  e só o IGUAL segura a gaiola **no meio** do poço. Uma proposta, a provar: pedras em cordas compridas, que **pousam** no fundo do poço do contrapeso
  com o cesto descendo e deixam de pesar (a Casa pesa o que pende; a regra da s14 pelo avesso), parando a gaiola numa altura que só a conta acha, de
  frente para um nicho na parede do poço. Pede recompensa, arte (o nicho, as cordas) e uma sessão inteira.
**Testado no navegador** (servidor próprio na 5402, sem recarga, desligado no fim; PC 960 × 540 e celular 844 × 390): a manivela de fora chama a
gaiola; de dentro, ela sobe com o jogador; a pé até a galeria e pela porta do alto até a passarela da Biblioteca (+7,3); de dentro, lá do alto,
desce ao patamar; o segredo: a corda do PEQUENO queimada pelo arremesso de Fogo de verdade, a gaiola desce, o dado de Peso no cesto de dentro, ela
sobe. `verify_colisao --sala 34 --resolvidas` sem buracos; `npm run verificar` limpo.
**Para os outros.** **[cenógrafo]** de dentro da gaiola a manivela fica atrás, à direita, e mal aparece (o aviso aparece perto da porta): se quiser,
uma alavanca dentro da gaiola, ligada à mesma lógica. **[narrador]** nenhum texto novo («Rodar a manivela» continua).
**Decisão do Pedro (07/12): caminho opcional.** O puzzle antigo fica como está, o jeito sem a manivela de subir, sem recompensa e sem contar como
segredo (não entra na régua dos segredos, nem no orçamento de gemas e folhas). A proposta das pedras que pousam fica guardada, não vai ser feita.

## 181. A pergunta q14 (ESPERAR)

No corredor depois da s16 (O Fio Pesado), `after`, a 14ª pergunta do dado (`quiz.ts`): glifo `esperar`, certa «esperar». ESPERAR é avistada antes:
o dado murmura «EU ESPERAR» desde o cap. 1 e o achado forte é a cena do giz da s9 («EU ESPERAR VOCÊ», demonstração; `verify_c2_vocabulario`).
As erradas mudaram de «ficar · voltar · ver» para **«ficar · ver · pousar»**: «ficar» é a metade do composto (FICAR + DEPOIS) e o mais perto do
sentido; «ver» lê «EU ESPERAR VOCÊ» como «eu ver você»; «voltar» saiu (nenhuma cena deixava confundi-lo com ESPERAR) e entrou «pousar», o outro
murmúrio do dado parado («EU QUERER POUSAR»), glifo já visto, o erro de quem trocou os dois. `MEAN` novas: esperar (wait, esperar), ficar (stay,
quedarse), ver (see, ver), pousar (land, posarse). Testado na 5402 com `?cap2=1`: dispara sozinha no corredor, nos três idiomas, legível no PC
(1280 × 720) e no celular deitado. Com isso as perguntas do cap. 2 (q11 a q14) estão todas no jogo.

## 180. Os sons que faltavam no capítulo 2 (`?cap2=1`; sonoplasta, 08/12)

**O pedido.** O capítulo 2 vai para todos e o Pedro joga do começo ao fim: os sons que faltavam, no estilo que o capítulo já tem (só pedra, ferro,
corrente e corda; o quarto úmido; nada «mágico», §79 e §86), sempre gravações reais com créditos e scripts. A lista: o baque de ferro da grade na
soleira (s1, §171), o ferro do prato grande (s2, §172), o baque duplo do X (s5, §173), o estalo da corda que solta o braseiro (s7, §169), as pedras
caindo juntas (s8, §170), a trava da C8 (s11, §156), e conferir o resto. **Nenhuma mudança de tempo, peso, colisão ou lógica:** só a chamada do som
no evento que já existia (e, onde não havia evento de som, uma linha com ela). O registro inteiro: `docs/cap2/som.md` §8.

**O achado maior: o baque do Peso chegava 2,2 s atrasado.** O `weightDown` nasceu como «o contrapeso desce» (2,2 s da corrente correndo, o baque no
fim), mas as salas o tocam no instante do pouso, em 16 lugares (a grade que fecha, o braseiro na areia, o cesto no prato, a pedra no poço, a roda no
batente): via-se a peça bater, ouvia-se a corrente e só depois o baque. O arquivo ficou só com o baque (as mesmas gravações, no mesmo nível); a corrente
correndo continua no `chainRun`, que as salas já tocam quando a peça arranca. Conserta de uma vez o capítulo inteiro, sem tocar nas salas.

**Os sons novos** (`audio.ts`; as salas chamam com `ctx.sfx`):
- **s1, `gateSill`:** quando G1 ou G3 pousa na soleira, a sapata de ferro bate na chapa (ferro em ferro, curto e claro, por cima do baque da grade),
  as barras estremecem e a chapa afunda no caixilho com um «clunk» seco: ouve-se que a soleira foi pisada. O recomeçar põe as grades sem som.
- **s2, `panMove` e `panStop`:** o prato grande andando (o travessão geme no pino, a coluna corre na guia de ferro, as correntes) e batendo no fim do
  curso com todo o peso; parando nivelado, um assentar mais leve (o braço encontra o meio). Era o `scaleSettle` das balancinhas.
- **s5, a pedra caindo na placa e o X:** `stoneFall`, duas tomadas (o baque cheio; pedra em cima de pedra, mais seca) com o estalo seco de pedra no
  ataque. O X cai em 70 ms (a barra de baixo, depois a de cima nas pernas do cavalete): dois ataques secos, duas tomadas diferentes, «ba-dum». Ali a
  sala continua chamando `'plate'` (o dado reage a ele), com `key` `'pedra'`; e as duas placas que a barra afunda no mesmo quadro tocam um `plateDown` só.
- **A corda, `ropeSnap`** (s5, s7, s8, s9, s12 a s15, s17, s18): no instante em que a peça começa a cair, as fibras estalam no fogo, rasgam, a corda
  cede e a ponta chicoteia. Antes, a queima só tinha o «fff» do `ignite` no começo, e a queda vinha muda.
- **s8 (e s9, s14), as pedras em cadeia:** cada pedra que bate no fundo é um `stoneFall`; as que batem juntas (uma em cima da outra) viram uma
  cascata curta, alternando as tomadas, cada uma um pouco menor e mais alta. Era um `weightDown` por quadro.
- **s11, a C8, `latchShut` e `latchOpen`:** a lingueta da lousa velha salta na fenda (trava a placa embaixo) e solta (a mola cede, o ferrolho corre;
  logo depois a placa sobe com o `plateUp` dela). Era o grampo da Ponte de Frases (`bridgeLock`). A lona pega fogo com o som do pano.
- **O que estava errado no resto (item 7):** a gangorra (s6, s16) tocava a pedra arrastando inteira (2,6 s) só quando já tinha batido: agora
  `troughTip` (a pedra raspa no eixo, 0,5 s, quando sai do batente) e `troughStop` (o toque seco no outro). O funil da s14 tocava a mesma pedra de
  2,6 s a cada pequeno (a calha leva 0,4 s): agora `stoneSlide` e, na pilha, `stoneFall`. As rodas (s3, s8, s9, s13, s15) tinham a partida e o freio
  e silêncio no meio (o píer da s3 anda 5 m; a manivela da s9 leva a gaiola 8,8 m em ~7 s): agora a corrente corre o caminho todo (`ctx.chain`,
  opcional no `Ctx`; `Sfx.chainHold`, o laço `chain_run` que já existia, entrando devagar depois da partida).
- **Ficou como estava** (já estava bom): as grades (`chainRun` e o baque), a partida e o freio das rodas, as balancinhas, as placas, a porta, o
  `piece`, o erro, as quedas no prato (s12, s17, s18: o `weightDown`, agora no tempo certo), o móbile, o fim (s18).

**A mixagem.** Pelo motor, cada um sozinho, no quarto do capítulo 2 (pico do volume momentâneo; a régua: placa −19,5, corrente −22,5, balancinha
−21,4, peso batendo −18,1): a soleira −19,3 (junto do baque da grade), o prato andando −21,0, batendo −18,0 e parando nivelado −21,5, a pedra
caindo −19,1, a corda −21,2, a lingueta −19,3 e −20,8, a calha −22,4 e −21,6, o pequeno na calha −23,1. Os baques abrem um pouco de espaço na
música (como a porta); os mecanismos contínuos não abaixam com nada (só a pausa e o mudo).

**As fontes:** as mesmas da 5ª leva (rubberduck, bart, qubodup, themightyglider, bmaczero, Kenney, AntumDeluge), e três downloads novos da página
das travas, Mechanical Sounds de bmaczero (CC0, conferido na página): `rattle1.wav`, `lightclunk2.wav`, `squeakyclick2.wav`. Sete arquivos novos
(55 KB; o áudio foi de 4,15 para 4,19 MB); `AUDIO_VERSION` 13. `CREDITS.txt`, `fetch_audio.sh` e `build_audio.py` (8ª leva) atualizados. O cache
do `sw.js` não foi mexido (sobe no commit).

**Testado:** `tsc`, `npm run build`, `npm run verificar` (todos os `verify_c2_*` passam) e `verify_i18n`; no navegador (servidor próprio na 5401,
`?cap2=1`, derrubado no fim), com ações do jogo e o registro do motor de som (`__mdd.audio().log`): s1, o dado posicionado em Pd (a placa afunda, as
correntes correm, G3 pousa na soleira: `gate_sill` junto do baque); s2, o dado em Ab (o prato anda e para nivelado; recolhido, anda e bate no fim do
curso); s9, a manivela (a corrente segura em 0,8 por ~8 s até o freio); sem erro de página. As outras chamadas (as cordas, as pedras, a C8, a
gangorra, o funil) foram conferidas no código e ouvidas na faixa, não disparadas no navegador.
**A faixa de demonstração** (64 s, gravada pelo motor do jogo, sem música, no quarto do capítulo 2):
`/tmp/claude-0/-home-user-dungeon-depths/18b32634-8cae-52e0-943d-b710a2854822/scratchpad/sons_cap2/sons_cap2_demo.mp3`. A ordem: 1 s, s1 (a placa,
as correntes, G3 pousa na soleira aos 1,65 s) e a soleira sozinha (4,2 s); 7 s, s2 (nivela aos 7,9; pende aos 10,9; vira de um lado ao outro, bate
aos 14,8); 17 s, s5 (a corda queima, arrebenta aos 17,8, a pedra cai na placa aos 18,3) e o X (21 s: arrebenta; as duas barras aos 21,54 e 21,61);
24,5 s, s7 (a corda à vista queima, arrebenta aos 25,3, o braseiro na areia aos 25,8); 28,5 s, s8 (arrebenta; três pedras aos 29,1); 31,6 s, a C8
(a placa, a lingueta trava aos 32,5; solta e a placa sobe aos 35); 38 s, a gangorra (vira e bate, duas vezes); 42,5 s, o funil (dois pequenos);
46 s, a roda (parte, a corrente corre 4,6 s, freia e bate aos 50,6); 53 s, o peso batendo; 57 s, o `weightDown` **antes** (a corrente 2,2 s, o
baque no fim) e, aos 61,5 s, **agora** (o baque na hora).

## 182. O capítulo 2 publicado: sem a chave, e o capítulo 1 duro como padrão

Decisão do Pedro (08/12): o capítulo 2 vai para todos e, junto, a versão DURA do capítulo 1 (as leis L2/L3 de §159 e as três últimas salas de
§163). No jogo publicado, sem nada na URL: o capítulo 1 duro, a passagem 1→2 no Poço de Carga, o capítulo 2 inteiro, o altar do Eco e o fecho 2→3.

**A chave.** `src/scene/plan.ts`: `CAP2 = Q.get('cap2') !== '0'` (era `Q.has('cap2')`) e `DURO = CAP2 || Q.has('duro')` (o mesmo de antes, agora
ligado). Só para teste, `?cap2=0` volta ao jogo antigo (o fim no Tribunal, sem o duro; `?cap2=0&duro=1` dá o antigo com o duro); `?cap2=1`
continua valendo e não muda nada. Nenhum outro arquivo lia a URL: todos usam `CAP2`/`DURO` (constants, frame, tribunal, biblioteca, herpages,
as salas e as balanças). Os comentários que diziam «só com ?cap2=1» e enganariam quem lê foram corrigidos; os de histórico ficaram.
(Cuidado: um salvo feito no capítulo 2 aberto com `?cap2=0` não acha a sala dele; é só para teste.)

**Os salvamentos de quem já jogava** (`story/save.ts`, `engine/save.ts`, `engine/boot.ts`):
- o resumo do salvo ganhou `duro` (com que versão do fim do capítulo 1 foi feito; os de antes não têm). Ao carregar um salvo DENTRO do Claustro,
  da Memória ou do Tribunal feito com a outra versão, o jogador começa na ENTRADA da sala (a posição era de outra sala: outros braseiros, outro
  chão). A sala não resolvida já começa limpa (o salvo não guarda o meio de um puzzle); a resolvida continua resolvida;
- quem terminou o capítulo 1 (o salvo no Tribunal resolvido, com `cap1` e `peso`) volta na entrada do Tribunal resolvido, sem tela de fim, sai
  pela porta, desce o corredor e entra no Poço de Carga, onde a passagem 1→2 começa (o marco `passagem1`), e segue para a Placa;
- os salvos em qualquer outra sala do capítulo 1 voltam iguais (posição e estado);
- o resumo também guarda o capítulo de verdade (`chapter`: 2 depois da passagem; era sempre 1 na tela de espaços).
Provado com salvos gerados pelo código publicado (o commit anterior, num worktree, sem chave) e carregados no jogo novo: o fim do capítulo 1
(pela tela inicial e «Continuar» também), o Claustro não resolvido, a Memória resolvida, o Tribunal não resolvido e a Lei Pequena no meio da sala.

**Dois defeitos achados no caminho, corrigidos (só ligação e salvamento; nada de puzzle, arte ou texto):**
1. **A Ponte de Madeira sumia no alto da rampa.** O friso da galeria da Biblioteca (`rooms/bibGiz.ts`, só com o capítulo 2) põe as palavras de
   trás para a frente a partir do trecho liso; a 1ª caía antes do começo do caminho (s < 0) e, sem dar a volta, ia parar 67 m para fora da sala
   (invisível). Isso esticava a caixa da Biblioteca até a Ponte de Madeira: no patamar de cima da rampa o motor achava que o jogador ainda estava
   na Biblioteca, não desenhava a Ponte (a tela ficava preta) e o salvo gravava a Biblioteca. Agora o caminho do friso dá a volta (a 1ª palavra
   fica na parede da frente, e o trecho escuro para antes dela). Valia desde o `?cap2=1`; com a publicação, ia para todos.
2. **Voltar por uma sala de antes desfazia as salas de depois ao carregar.** O carregar só resolvia as salas ANTES da sala salva. No capítulo 2 o
   caminho volta à Biblioteca (a s9 sai na passarela de cima): salvo ali (o salvo automático ao entrar), recarregar devolvia a Balança, o Tribunal e
   a s1 a s9 ao começo. O resumo agora guarda `done` (as salas adiante já resolvidas e visitadas, pelo nome) e o carregar as resolve também. Os
   salvos sem o campo continuam como eram.

**Os verificadores.** Só `verify_recusa` testava «sem a chave»: a parte 2 agora confere que, sem chave, o capítulo 2 está no jogo e o fim do
capítulo 1 é o duro (Claustro 6 braseiros, Memória 7, Tribunal 5 e 8 frases acendíveis); a parte 3, com `?cap2=0`, confere o jogo antigo como
era (a Lei Pequena erra como antes, nenhuma recusa; o fim no Tribunal; 5, 4, 5 e 0). A parte 1 (a recusa em toda sala, com `?cap2=1`) não mudou.
Os que passam `?cap2=1` continuam passando (é o mesmo jogo).

**Conferido no navegador, sem chave (porta própria):** o Tribunal duro → corredor → Poço de Carga → a passagem 1→2 (o cartão «UM · O Ato», a
linha 1, «DOIS · A Medida») → a Placa; e, de um trecho da passada que foi interrompida (o Pedro vai jogar ele mesmo): a cena do giz na passarela,
o altar do Peso, o altar do Eco com o caderno, a placa, a porta, o fecho 2→3 («A Medida», a linha 2, «Fim da demonstração»), as 6 gemas, os 10
furos (a face 4 do cap. 2 num quadrado), salvar e recarregar em vários pontos, uma olhada em inglês e espanhol e a interface no celular deitado.
`public/sw.js` não foi mexido (sobe ao publicar).

## 183. O começo mais claro: o braseiro e o caderno que respiram no Poço, e o aviso do atalho

Três mudanças no começo do capítulo 1, aprovadas pelo Pedro (08/12). Substitui o lugar do caderno da §41 (a §41 ganhou a nota «mudou: §183»).

**1. O primeiro braseiro do Poço respira — a ÚNICA exceção da L2 («nenhuma dica de mecânica», `CLAUDE.md`; `docs/DIFICULDADE.md` L2; `PUZZLES.md`).**
Só no Poço, só esse braseiro, só até o jogador pôr o dado nele pela primeira vez. Desde que o dado está na mão (e a explicação dele terminou; antes
disso, na abertura, a legenda ainda diz «Um braseiro frio.» e nada pulsa), a brasa acende e apaga devagar: ~3,4 s por fôlego, com um instante quase
apagada embaixo (`breath(t)` em `brazier.ts`). É brilho de brasa, não ícone: as brasas da cesta esquentam do quase preto a um vermelho de brasa
(o `emissive`), um brilho vermelho fraco no ar em cima delas, um disco de luz no fundo da cesta (o ponto onde o dado assenta fica levemente
marcado) e uma luz de brasa vermelha e fraca (no máximo ~7,6, contra 40 da chama acesa) que tinge a parede do canto. A cor da luz (0xe04a1c) fica
fora da faixa do laranja de fogo que o motor faz crepitar: a brasa respira em silêncio (nenhum som mudou). O pulso para quando o braseiro pega
e nunca mais volta: a condição é o marco `fogo` (o mesmo do 1º fogo, salvo), então nem um salvo carregado nem o `reset` da sala o trazem de volta.
O que é montado (o brilho, o disco e a luz) é montado com a sala (`Brazier.enableBreath`, só no Poço), nada se cria no meio do jogo.

**2. O caderno vem para dentro do Poço** (`rooms/vestibulo.ts`, a variante 1). Caído aberto no chão, à esquerda da porta de saída, embaixo de
ACENDER (o braseiro fica à direita), a 1,5 m da parede do fundo. À vista: uma luz fria e baixa (a cor do céu do poço, rebatida no fundo; não
crepita) deixa o canto legível desde o acordar. Desde que o dado está na mão, ele **respira com o mesmo pulso e o mesmo relógio da brasa** (os dois
acendem juntos): o papel acende quente, um brilho no ar em cima e uma poça fraca no chão. Antes do dado ele está lá, parado, e não se pega (a
abertura vem antes: a porta trancada, o Escrivão, o dado). O jogador pega ele mesmo («E · Pegar o caderno», como antes). **A porta do Poço só abre
com o braseiro aceso E o caderno guardado** (o fim do passeio guiado); o trinco saiu do Vestíbulo, que ficou como era (os três braseiros, DOIS, a
porta da direita). O caderno do Vestíbulo e o código dele saíram.

**As falas do dado, na ordem nova** (nenhuma linha de história nova: as mesmas falas, em outro lugar e numa ordem que ensina uma palavra nova por
frase; os glifos de antes do caderno não mudaram):
- a abertura, como era: (o Escrivão) `VOCÊ VIVER ?` · `EU DAR DADO` · `VOCÊ LER`; o dado caído `EU CAIR` · `VOCÊ AJUDAR EU ?`; na mão `VOCÊ
  CONDENADO BOATO` · `EU AJUDAR VOCÊ` · `ACENDER BRASEIRO` (com o desenho); o pensamento «Pesa como se me conhecesse.»;
- **acendendo primeiro** (o caminho natural: o dado acabou de pedir o braseiro): `VOCÊ ACENDER CONFIRMADO` (CONFIRMADO, nova) e, com o caderno ainda
  no chão, ~1 s depois, o dado vira o olhar para ele: `LIVRO` (com o desenho; nova) · `VOCÊ PEGAR LIVRO` (com a mão; PEGAR, nova); pegando:
  `VOCÊ ABRIR LIVRO` (ABRIR, nova); a tela escurece, o ícone pulsa (e no PC o aviso da tecla, abaixo); se demorar 8 s, `VOCÊ ABRIR LIVRO` de novo;
  o passeio guiado; guardando, a porta abre e `EU SENTIR ALEGRIA` (SENTIR e ALEGRIA, como sempre foi);
- **pegando o caderno primeiro** (o dado não chamou): `LIVRO` · `VOCÊ ABRIR LIVRO` (o LIVRO sozinho primeiro, para não chegarem duas palavras
  novas numa frase só; antes, no Vestíbulo, quem pegava antes ouvia direto «VOCÊ ABRIR LIVRO»); o passeio; guardando, nada (o pedido de acender
  volta a contar os 50 s); acendendo: `VOCÊ ACENDER CONFIRMADO` · `EU SENTIR ALEGRIA` e a porta abre.
`EU SENTIR ALEGRIA` sai **uma vez só** no Poço, quando as duas coisas estão feitas (antes saía depois do 1º fogo e de novo depois do caderno, que
agora ficariam no mesmo minuto). Quem pula a abertura (§92) não ouve a comemoração do fogo (como já era) e o dado chama pelo caderno ~1 s depois
de o braseiro pegar. («VOCÊ VER LIVRO» e «VOCÊ ESCREVER LIVRO», que a §41 cita, não existem no jogo desde a §50: o dado diz «LIVRO» e «VOCÊ PEGAR
LIVRO», uma palavra nova por frase. Não voltaram.) O `tools/verify_vocabulario.mjs` passou LIVRO, PEGAR e ABRIR (pelo desenho do dado) e o caderno
guiado (ACENDER e BRASEIRO no diário) do Vestíbulo para o Poço, e tirou o ESCREVER que o dado não diz (ninguém o exige antes da Biblioteca, onde ele
tem figura); o léxico não mudou; o verificador passa.
(O título dos autos do Vestíbulo continua LIVRO, `story/autos.ts`: é o título que ELA deu à sala, e às vezes os dois não batem. Fica para o
narrador decidir se continua.)
**Decidido (narrador, 10/12):** o título do Vestíbulo passa de LIVRO a **LER** (`story/autos.ts`; `HISTORIA.md` D3 e o índice). O Vestíbulo não
tem mais livro; é a 1ª sala em que a escrita muda («A escrita mudou.») e é preciso ler de novo, e LER é a última ordem do Escrivão na abertura
(«VOCÊ LER»): o índice do capítulo abre com VOCÊ · LER, a fala dele de volta. Já se lê ao chegar (fala no Poço; figura depois na Biblioteca), não
diz quantos nem quais braseiros, e nenhuma outra sala usa LER. Força 0 na escada E2. O Poço fica com VOCÊ (no aro do furo): não ganha LIVRO.
As duas linhas novas da interface (o aviso da tecla J) também conferidas pelo narrador: ficam como estão (é interface, não pensamento; «caderno»
em pt, «notebook», «cuaderno»).

**3. O aviso do atalho no PC** (`App.tsx`, `.book-keyhint` em `ui/story.css`). Junto com o escuro e o ícone pulsando (`ui.bookCall`), no meio da
tela, grande (a letra grande da interface), numa placa de pedra com a moldura dourada do kit (§155): «Aperte [J] para abrir o seu caderno», com
a tecla de pedra da interface no meio, a tecla de verdade das configurações (`keyName(keys.diario)`). Respira devagar com o ícone; some ao abrir
o caderno. Só no PC: o jogo distingue pelo `pointer: coarse` (o mesmo `coarse` dos botões de toque e do `.hint-pc`); no toque não aparece (lá se toca
no ícone). Com o caderno chamando, o «Clique para jogar» (mouse solto) não aparece por cima dele. **Linhas novas (narrador, conferir):**
`T('Aperte', 'Press', 'Pulsa')` e `T('para abrir o seu caderno', 'to open your notebook', 'para abrir tu cuaderno')`.

**Os salvamentos de antes** (`story/progress.ts` e `rooms/vestibulo.ts`):
- quem já tem o marco `caderno` segue igual (o caderno nem aparece no Poço);
- salvo **no Poço sem o caderno**: acha o caderno lá. Se o braseiro já tinha sido aceso (o marco `fogo`; no código publicado a porta já tinha
  aberto), ele volta **aceso** e não respira; o caderno respira no chão, o dado chama («LIVRO», «VOCÊ PEGAR LIVRO») e a porta só abre depois dele
  (a sala resolvida de um salvo, `skip`, também espera o caderno). Sem o fogo, o braseiro respira e é o caminho de um jogo novo;
- salvo **fora do Poço sem o caderno** (no Vestíbulo, antes de pegá-lo lá): **ganha o caderno sozinho** ao carregar, como quem já tinha passado da
  sala 2 quando o caderno nasceu (§41). Escolhido por ser o mais limpo: mandar o jogador de volta ao Poço buscar o caderno desfaria o salvo, e o
  Vestíbulo não tem mais caderno. Ele não vê o passeio guiado (como os salvos antigos da §41); o caderno abre normalmente com J ou o ícone.
Provado com salvos gerados pelo código publicado (o worktree de `HEAD`, porta própria, sem chave) e carregados no jogo novo: A (Poço, braseiro
aceso, sem caderno): o braseiro volta aceso, o dado chama, pegar, o aviso J, o passeio, a porta abre só depois; B (Poço com o dado, sem fogo): a
brasa respira, o caderno está ao alcance; C (Vestíbulo sem caderno): ganha o caderno, J abre (sem guiado), a porta do Vestíbulo abre com dois
acesos; D (Vestíbulo com o caderno pego lá): igual a antes, a porta abre com dois acesos.

**Nada mudou** nos furos (o do Poço é o mesmo), nas gemas, nas perguntas do dado (a q1 continua depois da Lousa; a calma das perguntas pede o caderno,
que agora chega antes), na planta, nos puzzles, nas outras salas, na música e nos sons.

**Conferido** (servidor próprio, porta 5400; o código publicado na 5401): PC 1280×720, jogo novo pulando a abertura, acendendo primeiro (a brasa
pulsando ~0 → 7,6 e parando no 1º fogo, o caderno pulsando junto, o chamado, pegar com E, o aviso J no meio da tela, J abre e o aviso some, o
passeio guiado, a porta só depois, `EU SENTIR ALEGRIA` uma vez, a porta e o Vestíbulo); celular deitado 844×390 com toque, a abertura inteira
(acordar, a porta trancada, o Escrivão, pegar o dado, a explicação) e o caderno primeiro (sem o aviso J, o ícone tocado abre, o passeio, depois o
fogo e a porta). Os quatro salvos acima. Nenhum erro na página. A tela cheia não dá para ligar no navegador sem tela; o aviso não depende dela (é
o mesmo PC com o mouse preso). `tsc`, `npm run build`, `node tools/verificar.mjs` (sem `--tudo`), `verify_i18n` e `verify_vocabulario` passam.
Duas capturas (no scratchpad do agente): o braseiro e o caderno no auge do pulso, e o aviso da tecla J. `public/sw.js` não foi mexido.

## 184. Auto-mira e lousas-painel (`?painel=1`)

Pedido do Pedro (06/12, ideia de um amigo dele; `ROTEIRO.md`, «Depois das salas do cap. 2»). **Só com `?painel=1`**: sem a chave o jogo fica
exatamente como era (o capítulo 1 está publicado e o Pedro quer ver antes). A auditoria sala por sala é do `enigmista`
(`docs/AUTOMIRA_PAINEL.md`): as regras, a tabela dos dois capítulos e as cinco correções que o motor seguiu. O motor: `src/scene/engine/painel.ts`.

**A auto-mira.** De perto, quando a mira passa perto de um alvo válido à vista, o ponto da AÇÃO gruda nele: o fantasma do posicionar assenta no
alvo, o realce da mira de Fogo segue o alvo e o arremesso vai até ele pelo arco calculado (`arcTo`, a mesma conta da mira de Fogo). A câmera não
vira e nada novo aparece na tela. Parâmetros (`AUTOMIRA`): **raio 3,2 m** (o alcance do posicionar), **cone 6° no PC e 9° no celular**, solta a
**1,25 ×** o cone. Uma sala muda com `Room.autoAim = { raio, ang }` ou desliga inteira com `Room.autoAim = false`. As regras do enigmista:
- **alvos**: os encaixes da sala (`sockets` com `r > 0`; o ponto é o centro do dado em cima, como no posicionar), as casas das lousas-painel e as
  placas (`makePlate`), e `Room.alvos()` se uma sala quiser mais; cordas, frases e tábuas NÃO (ficam na mira de Fogo exata de hoje);
- **pela face**: cada alvo diz a face (`Socket.face`: 3 Fogo, o padrão; 2 Peso nos pratos, bacias e cestos de `pesoMovel`, `pesoRoberval`,
  `pesoFisica` e da Lousa de Giz; as placas são de Peso, as casas de lousa de Fogo): com o Fogo na mão só gruda em alvo de Fogo, com o Peso só em
  alvo de Peso;
- **a mira exata ganha**: se a mira de Fogo crua está numa corda, frase ou tábua, ou se o raio cru bate, antes do alvo, em outra coisa, não gruda;
- **à vista de ponta a ponta**: qualquer coisa entre o olho e o alvo o esconde, menos o próprio objeto dele (a cesta do braseiro, a laje da placa):
  a lona da C8, as barras da janela da s1, o peitoril do vão do Contrapeso escondem;
- **o encaixe grudado passa pelos mesmos testes do posicionar** (o alcance de 3,2 m, o corredor, a porta e a saída); se falha, vale o raio cru;
- **fora**: no escuro da Casa, nas cenas, com o caderno ou uma conversa, e em tudo marcado `autoAim: false` (`Socket.autoAim`, a lousa e a placa).
  Marcados (a lista do enigmista, §5.2): os quatro braseiros acesos da Lousa (contar é a ideia), os do pátio dos Nichos, dos Banhos Secos e da Galeria,
  os da Casa na Ponte de Frases, os dos cantos do Escuro, todo braseiro que sobe de constelação (`makeRiser`, também depois de subir), a lousa da
  Casa Escreve, a lousa dos Nichos (painel sim, mira não), a placa do vão do Contrapeso, as 16 placas da Lousa de Pedra, as 9 da Lousa de Giz e a da
  p25, as duas da p21, as 9 da C8, os soquetes da p23, p25 e p27. A S1 fria nunca entra.

**As lousas-painel** (como no The Witness). Com a mira numa lousa-painel a até 3,2 m, o aviso «Tocar a lousa» (E / AGIR / clique) leva a câmera
deslizando (0,5 s) para a frente dela, enquadrada (~85% da altura da tela, PC e celular deitado); o jogador fica parado onde está. No PC o mouse se
solta (sem pausar o jogo) e o clique escolhe a casa (o cursor vira a mãozinha sobre uma); no celular, o toque. **O toque é o posicionar de hoje**
na casa tocada: o dado volta para a mão se estava fora, a sala o vê na mão por um quadro (o «um arremesso, um toque» se rearma) e ele faz o
posicionar até o ponto da laje em frente ao lampião (`placeDieAt`, o mesmo código do posicionar, com a mesma animação curta de 0,36 s); a sala
acende a casa pelo `hit()` de sempre. Por isso as regras e os verificadores das salas não mudam. Com outra face na mão, o toque faz o que ela faz ali
hoje (nada). As faces trocam (1-6, a roda; no celular, o botão GIRAR); **Esc**, o botão direito, **E** ou o botão **Voltar** (toque) saem (0,35 s).
O relógio não para (o painel não entra no `busy`) e o mundo continua desenhado. O dado e o giz da mão descem para o canto enquanto o painel está
aberto (o dado tapava as casas da direita). **Sai sozinho** quando a luz apaga (a recusa, o escuro do Escuro: a sala é olhar o teto no escuro),
numa cena, com o caderno ou uma conversa que segura, quando o jogador é levado (a recusa com volta à entrada) e quando a lousa some ou adormece;
**não abre no escuro**. As lousas-painel são **marcadas por sala** (`painel: true` em `makeWallBoard`; nenhuma lousa entra sozinha): a Lousa (as
duas e a porta-lousa, só acordada), o Fio de Fogo (as três do balcão), os Nichos, O Que a Casa Confirma, a Sala de Aula (a e b) e O Escuro (as três).
**Nunca**: a Casa Escreve (é a Casa que escreve), a S1 e a (c) frias, e as lousas de CHÃO (a Lousa de Pedra, a Lousa de Giz, a C8, o chão do Fio):
nelas o lado de onde se lê é a ideia, e uma câmera de cima resolveria por quem olha (auditoria, §0). `Room.painel = false` desliga uma sala inteira.

Textos novos nos três idiomas: «Tocar a lousa», «Clique numa casa · Esc · sair» (PC), «Toque numa casa» e «Voltar» (celular).

**Conferido** (servidor próprio na porta 5402): `tools/verify_automira.mjs` (novo, pede servidor; entra no `verificar -- --tudo`): (1) com a OUTRA
face na mão, nenhum dos 248 alvos ligados gruda; (2) no Escuro, com o painel aberto, a recusa solta a câmera no mesmo quadro em que a luz começa a
cair, e o aviso não aparece no escuro; (3) nenhum dos 100 alvos desligados gruda, olhando direto de 2 m com a face certa, em todas as salas;
(4) as lousas-painel por sala (Lousa 3, Casa Escreve 0, Fio 3, Escuro 3, as de chão 0); (5) o encaixe grudado além da sala ou de 3,2 m não é usado
pelo posicionar; (6) a Lousa resolvida pelo painel (casas 0 e 8: a grade sobe), a câmera dentro da sala e Esc saindo. À mão: a Lousa no PC
(1280×720) e no celular deitado (844×390, toque), as duas casas e o Voltar; todas as lousas-painel abertas de frente (as câmeras do Fio ficam no
balcão, a 1,6 m da parede); a auto-mira num braseiro de perto (4,5° fora, de 2,2 m: o arremesso passa a 0,05-0,09 m do alvo, contra 0,46 m sem a
chave) e de longe (6,3 m, 2° fora: não gruda); o mesmo teste sem a chave (nada gruda). Sem `?painel=1`: `node tools/verificar.mjs` (sem `--tudo`),
`tsc`, `npm run build` e `verify_i18n` passam. Capturas no scratchpad do agente: a lousa-painel no PC e no celular e a mira grudada num lampião.
`public/sw.js` não foi mexido. **Falta:** o Pedro ver (o cap. 1 só vira padrão depois dele) e decidir a lousa dos Nichos com painel (o enigmista
recomenda sim, sem auto-mira: é o que está). Depois, se quiserem: o painel de giz das casas da Lacuna e do Móbile (com a regra 9 da auditoria, a
câmera do lado de cá) e registrar as pontas das calhas como alvos de Peso.

**Padrão desde 09/12 (pedido do Pedro).** A auto-mira e as lousas-painel valem para todos, sem chave; `?painel=0` volta ao controle antigo, só para teste.

## 185. Pequenas melhorias (a face ao recarregar, o tranco, o verificador da s3)

Três pedidos pequenos do Pedro (10/12). Nada de puzzle, arte, texto ou som mudou.

**1. A face do dado ao recarregar.** Antes, carregar um salvo punha sempre o Fogo na mão. Agora o resumo do salvo (`SlotMeta`, `story/save.ts`)
guarda `face` (a face na mão quando gravou, 1 a 6; `engine/save.ts`), e o `begin` (`engine/boot.ts`) a põe de volta na mão (`applyFace`, sem som
nem brilho) **só se o jogador tem o dado e a face está liberada** (os marcos `peso`, `eco`...: `FACES[n-1].unlocked`). Salvo antigo sem o campo, ou
com uma face que o jogador não tem: o Fogo, como antes. Conferido no navegador: um salvo do cap. 2 (A Lousa de Pedra) com o Peso na mão volta com o
Peso, pelo caminho normal (tela inicial → «Continuar» → carregamento) e com `?titulo=0`; o mesmo salvo sem o campo volta com o Fogo; trocar para o Peso
e gravar escreve `face: 2`, e recarregar devolve o Peso; um salvo do cap. 1 com `face: 2` e sem o marco `peso` volta com o Fogo.

**2. O tranco de ~10 s depois de recarregar: só com `?titulo=0`.** Medido com o tempo entre quadros (rAF) e as montagens de material (`linkProgram`)
num Chromium com SwiftShader, PC 1280×720, salvo no meio do cap. 1 (O Pano, a porta para a Biblioteca) e do cap. 2 (A Lousa de Pedra, a porta para as
Gangorras), atravessando a porta logo depois de começar:
- **caminho normal** (a abertura, a tela inicial, «Continuar», a tela de carregamento): nenhum material montado jogando (0 `linkProgram`), pior quadro
  117 a 150 ms na travessia (o normal do SwiftShader aqui), nenhum tranco, nos dois capítulos;
- **`?titulo=0`**: 76 materiais montados no cap. 1 (64 ao começar, 12 na travessia) e 78 no cap. 2; um quadro de **12,3 s** na 1ª travessia (cap. 1)
  e de **11,0 s** logo ao começar (cap. 2). É o aquecimento da placa (§104: `compileAsync` de todas as salas) que, sem a tela de carregamento, cai no
  meio do jogo; o tranco é esse.
Como só existe no modo de teste, **não mexi** (pedido). Nota para depois: a tela de carregamento desiste de esperar o aquecimento depois de 15 s
(`loadT > 15`, `engine/boot.ts`); num aparelho lento a ponto de não terminar a tempo, o mesmo tranco poderia aparecer no caminho normal.

**3. O verificador da s3 (`verify_c2_contrapeso`) de 8 min 43 s para ~53 s,** com a saída idêntica linha por linha (só a linha do tempo muda; o
`diff` da saída antes e depois é vazio, também no modo `--serial`). Medido com o perfil da CPU: 98% do tempo era o ALCANCE do dado na `solve()` base
(8 mecanismos × 5 alvos, ~40 milhões de arremessos simulados), não as varreduras de altura de §178 (~13 s). Duas mudanças, as duas exatas:
- o arremesso simulado (`arremesso`) sem criar um objeto a cada passo: o chão e o teto em duas variáveis, a grade lida direto, o atrito calculado uma
  vez, e o «parado» (velocidade < 0,45) decidido pelo quadrado longe da fronteira (perto dela, o mesmo `Math.hypot` de antes): 8 min 39 s → 2 min 35 s
  de CPU;
- as 40 contas do alcance em paralelo (`worker_threads`, uma por núcleo, as mais pesadas primeiro; cada uma refaz o mesmo `buildWorld` e escreve numa
  memória compartilhada): 2 min 35 s → **53 s** com 4 núcleos. `--serial` faz tudo numa linha só (~2 min 35 s).
As provas são as mesmas e dizem o mesmo: uma saída (9 ações), a faixa 3 (nota 12), a placa só de dentro do elevador parado no meio (a faixa da
parada), nenhum ponto da entrada ou do píer a alcança em altura nenhuma, o peitoril da mureta, ninguém preso, cada peça necessária.

Conferido: `node tools/verificar.mjs` (sem `--tudo`; o contrapeso em 54,5 s), `tsc`, `npm run build`. `public/sw.js` não foi mexido.

## 186. Os nomes das salas na voz dela
(narrador, 12/12; aprovado pelo Pedro como está, `docs/NOMES_SALAS.md`). Os nomes na tela passam a ser o que ela escreveria no diário: um apelido,
uma impressão do corpo, uma piada contra o medo, um pedaço de uma folha (Embaixo da Luz, Na Fila, Gosto de Poeira, Lembrei de Cair, Duzentas e
Poucas...), nunca o que a sala pede. Substitui os nomes de lugar da §164, que continuam valendo como regra (nada de mecânica no nome).
- **Na tela:** `src/story/roomnames.ts`, os caps. 1 e 2 nos três idiomas (onde a frase já está numa folha, a tradução é a da folha). Ficam Os Banhos
  Secos, A Lei Pequena, A Antecâmara Fria, O Tribunal dos Boatos, O Móbile e O Ensaio. A legenda do Vestíbulo não muda.
- **As chaves não mudam** (planta, salvamentos, gemas, perguntas, autos). Conferido: nenhum texto de tela escreve nome de sala à mão; o cartão da
  sala, o caderno e os salvamentos passam pelo `roomTitle` (o caderno mostra só «Sala N»). Fica de fora o crédito «Biblioteca: estantes de...»
  (`ui/Menus.tsx`), que nomeia a arte, não a sala.
- **Os autos:** com os nomes novos batem Lembrei de Cair (CAIR) e O Ensaio (ANTES); quase, Pesar, Tique-Taque e A Estreia; a Biblioteca deixou de
  bater. A tabela: `HISTORIA.md` D3.
- **O capítulo 3:** os nomes da lista são os nomes, e as chaves, das salas na planta (`docs/cap3/planta.md`, `tools/planta/planta_cap3.py`, imagens
  refeitas; a conferência passa igual); no cap. 3 fica «Todos Contra Mim». Entram em `roomnames.ts` quando as salas existirem.

## 187. A abertura do ponto de vista do jogador

Pedido do Pedro (12/12; feito pelo `cenografo`): os closes do Escrivão na abertura (ele chegando andando, a mão tirando o dado do manto, o close
na mão, a câmera descendo por baixo do dado) denunciavam «cara de IA» na animação. A cena do poço agora é vista **toda de baixo, pelos olhos do
jogador**, sem câmera lá fora e sem close. Substitui os planos de fora da §33 (e o que restava deles na §36/§37/§99); o começo (§32: a porta
trancada, o barulho, «…Tem alguém aí?», andar até o poço e olhar para cima) e o fim (o dado acorda, fala, «Pegar o dado», o braseiro e o caderno
que respiram, §183) não mudaram. As falas e a ordem delas são as de antes.

**A sequência** (`src/scene/engine/opening.ts`, `updateScribeDrop`):
1. Olhando para a luz (zoom leve, 44°), o olhar se firma no círculo de céu e o zoom aperta devagar (11°; 9,5° na tela larga e baixa do celular
   deitado, onde ele ficava pequeno). Ele já está lá em cima, **de pé atrás da mureta**: de baixo, a mureta o esconde.
2. **A cabeça surge**: ele se debruça devagar por cima da mureta (2,8 s, em curva), a mão esquerda pousa na borda, e o capuz entra no círculo de
   céu olhando para baixo. O olhar do jogador acompanha o capuz e o deixa um pouco acima do meio da tela (longe da caixa de conversa).
3. **A conversa**, igual: `VOCÊ VIVER ?` · `EU DAR DADO` · `VOCÊ LER` (ele lá em cima, o jogador embaixo).
4. **O braço**: a mão direita, que estava atrás da mureta, vem com o dado preso nos dedos (por baixo da palma) e se estende para fora da borda,
   erguida e de lado (para que de baixo a manga e o dado fiquem contra o céu e não na frente do capuz); o braço dele não alcança o meio do furo e
   se estica até onde dá. Devagar (`hold`, com atraso de peso). O olhar sobe um pouco, para a mão. O dado ganha um brilho fraco próprio
   (`talkGlow`), que some quando ele para no chão.
5. **A mão se abre** (`open`; os dedos, que estavam fechados, `grip`, se esticam) e o dado cai, girando. **A queda é a câmera da abertura
   antiga** (§33; ajuste pedido pelo Pedro ao aprovar a cena): um corte para a câmera que desce POR BAIXO do dado, olhando para ele (o dado em
   cima, girando contra o círculo de céu, as paredes do poço passando), com o mesmo enquadramento (0,28 m de lado, 1,6 m abaixo, 56°) e o
   mesmo tempo (a física da queda); perto do teto da sala, corta para o olhar do jogador, que o vê bater no chão, quicar e rolar (`dropWatch`,
   `frame.ts`). Uma diferença: ela nunca fica a menos de 4,5 m abaixo da boca do poço (`LONGE_ESCRIVAO`). Antes ela nascia a 1,6 m do dado,
   quase colada no Escrivão; agora, no começo da queda, o dado vem descendo até ela e ele é só uma figura pequena no céu, sem close. O campo
   de visão entra de uma vez no corte (sem desfazer o zoom do olhar lá para cima).
6. Com o dado parado, o olhar volta lá para cima: **ele ainda está lá, um instante olhando**; então se endireita e se afasta da borda, some
   atrás da mureta, e fica só o céu. «Sumiu.» (o mesmo pensamento de antes) e a cena segue como antes (a câmera para a frente, o dado acorda).
   Depois da queda ficou este final, e não o antigo (em que ele sumia enquanto ninguém olhava e o olhar achava o céu vazio): a queda antiga
   termina no olhar do jogador, então a volta para cima emenda sem outro corte, e ele ainda lá, olhando, e depois se afastando é o passo 6 que
   o Pedro aprovou.

**A luz (contraluz):** ele fica contra o céu claro do poço, sem luz que o alcance pela frente (a luz de fora, `outdoor`, não acende mais na
abertura; o ar de fora, `outsideAtmo`, também não). O pano perde metade do brilho próprio (0,25 → 0,12, só neste Escrivão): o manto vira quase
silhueta, o debrum dourado do capuz e as faixas da manga desenham a forma, e os **olhos quadrados**, que não dependem de luz, ficam como a coisa
mais clara dele. Sem névoa nele.

**No rig** (`scribeRig.ts`, `ScribePose` em `scribe.ts`): três poses novas, sem mexer nas antigas: `hold`/`holdAt` (o pulso direito vai a um
ponto, devagar, cotovelo para fora) e `grip` (os dedos da luva, a corrente `RightHandIndex1..3`, fecham; `open` os estica). Os dedos entram na
lista de ossos que voltam à pose da animação a cada quadro.

**Duração:** do olhar para cima ao «Sumiu.», uns 30 s com a conversa lida (antes, uns 36 s). **Pular** (a plaquinha, segurar) continua igual e
foi conferido no meio da conversa, com o braço estendido e com o dado caindo: deixa o jogador de pé, com o dado na mão. `?intro=0`, `?intro=poco`
e o salvamento (o marco `caiu` quando o dado para) não mudaram.

**O que ficou parado de propósito:** o pátio lá fora (`vestibulo.ts`: a mureta, os postes, a trave, a corda, a névoa, as ruínas) continua no
jogo, mas só se vê pelo poço; a câmera de cinema (`cineCam`) só é usada na queda do dado. A nota de arte sobre ela, desenhada, foi
decidida (`DIRECAO_DE_ARTE.md` §10.1): nos caps. 1–4 ela fica como o modelo de hoje.

**Testado:** a abertura inteira no navegador (PC 1280 × 720 e celular deitado 844 × 390 com toque), do «Tentar abrir a porta» ao «Pegar o
dado» e o dado na mão, sem erros no console; pular em três momentos (de novo no meio da queda, depois do ajuste da câmera). Um GIF dos passos
2 a 6, duas capturas e um GIF só da queda (da mão abrindo ao dado pousado) ficaram com o Pedro.

## 189. As portas no encaixe e o dado talhado

Pedido do Pedro: menos «cara de IA». Duas coisas: a porta que sobe **atravessava a parede**, e o dado tinha a cara de coisa feita por fórmula.

**As portas (as 44, em 43 salas; todas saem de `buildDoor`, `kit.ts`; o desenho novo fica em `src/scene/doorgate.ts`).** A laje continua no
mesmo lugar (13 cm atrás da face da parede), com o mesmo curso, a mesma colisão e a mesma lógica de abrir. O que mudou é onde ela some:
- **a RANHURA**: logo atrás do aro, uma fresta de 15 cm em volta do vão inteiro (ombreiras e arco), que entra 10 cm na pedra além da borda do
  vão; o fundo é quase preto. A laje (8 cm mais larga que o vão de cada lado) corre DENTRO dela e some para cima por ela. Antes, ela furava o
  intradorso (paredes grossas, cap. 2) ou o teto e as paredes do corredor (paredes finas, cap. 1);
- **a parede grossa é cortada na ranhura** (`slottedWallGeometry`: a casca da frente e o resto, juntos numa malha só), senão o intradorso
  tampava a fresta; na parede fina, uma **garganta** de pedra (o forro do vão, 42 cm) continua o aro para dentro, e o corredor começa depois
  dela (o corredor também começava antes e tampava a fresta). Uma pedra de trás fecha o canto entre o arco e o corredor reto (o lintel de quem
  olha do corredor para a sala);
- **as guias de ferro**: duas tiras rentes à pedra, dos dois lados da ranhura, pelo contorno inteiro; a borda do lado da laje é metal vivo,
  polido pelo arrasto, com riscos, cravos e ferrugem embaixo;
- **a soleira**: a pedra do chão sob a laje (1 cm), gasta e mais clara no meio, onde se pisa, com a linha onde a laje bate e lascas na quina
  (`walkOver`: o jogador passa por cima);
- **a laje pintada à mão** (96 × 128 px, ~2 cm por pixel, como a alvenaria): **madeira** nas salas de tijolo (seis pranchas de larguras
  desiguais, cada uma com o seu tom e os seus veios, nós com o veio contornando, rachas de secagem; duas cintas de ferro com rebites em espaçamento
  desigual, um que caiu e deixou o furo, a ferrugem escorrendo; o pé apodrecido e lascado de bater na soleira; dos lados do medalhão, a madeira
  escura e lisa onde os condenados empurraram); **pedra lavrada** nas salas de cantaria do cap. 2 (as que passam `wallMat`): os golpes do cinzel
  em retalhos, a faixa lisa da borda com o chanfro, uma rachadura que sobe do canto, a pedra mais clara onde muitas mãos empurraram, a sapata de
  ferro do pé). Na sala úmida, o pé da madeira esverdeia. O medalhão de ferro (é nele que a runa vermelha brilha) é o mesmo nas duas.
- (`__mdd.doorPeek(v)` prende todas as portas num ponto do curso, para capturas.)

**O dado (`src/scene/dietex.ts`; tamanho, forma e física iguais).** As faces e o rosto saíram de `textures.ts` para um arquivo só deles (as
funções antigas de lá ficaram sem uso, para o cenógrafo das paredes não esbarrar; podem ser apagadas depois):
- **a pedra**: obsidiana quase lisa, com duas ou três nuvens largas no vidro e dois veios finos e tortos (no lugar do padrão de senos repetido);
- **as quinas gastas**: a aresta escurece onde a quina vira e é RALADA em poucos trechos, quase sempre perto dos cantos (onde o dado bate ao rolar),
  com duas ou três lascas, cada uma com a sombra dentro; cada face gastou diferente;
- **um filete de ouro só**, embutido num sulco, com falhas onde o ouro caiu; saíram o filete duplo, os entalhes, a moldura pontilhada, as
  cantoneiras e as runinhas soltas (enfeite por fórmula que disputava com o glifo e o rosto);
- **o glifo TALHADO**: a parede do sulco do lado da luz em sombra, a do outro lado clara, o ouro no fundo;
- **os pontos do número CAVADOS** (4 × 4 na face, 3 × 3 na testa do rosto): sombra na parede de cima, fundo preto, parede de baixo pegando luz,
  a quina gasta; no escuro, só o fundo do furo brilha, fraco, na cor da face (a face continua dizendo de quem é);
- **o rosto** (a afeição continua NEUTRA e igual em todos, decisão do jogador, §23/§51; mudou: §190, as expressões): os traços viraram ouro embutido, com a sombra de cada
  traço; a pálpebra de cima pesa no meio e a de baixo fica aberta nas pontas; o olho fechado cai em curva com três cílios (dorme, não sorri);
  a sobrancelha engrossa na ponta de dentro, e a da direita tem uma lasca no ouro, a mesma em todos os rostos (o dado é velho).

**Testado:** `npm run verificar` (tsc, build e os verificadores sem servidor: tudo certo); `verify_colisao` nas salas 8, 12 e 31 (parede fina,
parede fina com outra largura, parede grossa), com e sem `--resolvidas`: nenhum buraco. Capturas antes/depois (PC 1600 × 900, sem interface: a
porta fechada, subindo, e por baixo do arco; o dado na mão e no chão) e o dado na mão no celular deitado.

## 188. As paredes pintadas à mão

Pedido do Pedro: menos «cara de IA», e o que mais denunciava eram as paredes (a textura que mais se repete no jogo). Só textura e cor: nenhuma
geometria, colisão, puzzle, escrita, soquete ou decalque mudou; portas e dado são de outra frente (§189).

**O que estava errado.** A alvenaria do `Kit` (`brickTexture`: todas as paredes, tetos, pilares e corredores do capítulo 1 e os corredores de
ligação de todos) era um tijolo de 0,6 × 0,3 m em amarração perfeita num ladrilho de 1,2 m: a parede inteira era a mesma grade, repetida a
cada metro, com ruído em cada pixel. O piso (`floorTexture`), quatro lajes iguais de 0,6 m: um tabuleiro. A cantaria do capítulo 2 (`masonry`)
já era irregular, mas os escorridos desciam o ladrilho inteiro com a mesma força (listras iguais a cada 2,4 m).

**1. A cantaria pintada (`textures.ts`, `drawCantaria`).** Ladrilho de 4,8 × 4,8 m (256 px; a MESMA densidade de 53 px/m, nada muda de
tamanho na tela): fiadas de 0,26 a 0,41 m, blocos de 0,26 a 1,1 m, juntas que fogem das da fiada de baixo, de vez em quando uma pedra alta
que toma duas fiadas, beiradas tortas de pedra cortada à mão, cantos lascados (alguns grandes), poros, trincas e uma rachadura por ladrilho
que desce em degraus. A face de cada bloco é PINTADA como um pixel artist faz: poucos tons chapados (manchas de tom, com o pontilhado ordenado
entre um e outro, em vez de ruído em cada pixel), quina clara em cima e sombra embaixo, um pouco de cor própria por pedra. Com motivo: a água
que desce das juntas mancha a face (rara na pedra seca, frequente na molhada), o SALITRE faz crosta na junta e o musgo pega em cima das pedras
só onde é úmido (`umida`, `moss`). O piso segue o mesmo jeito: lajes em carreiras de largura e comprimento diferentes, o meio pisado mais
liso, uma laje afundada aqui e ali, terra nas juntas.
- **Uma textura por tema e variante** (3 por tema, mais o piso), não uma por parede: o tom de cada parede (`tint`) passou para a COR do
  material (`lambert` lê `map.userData.tint`), e a semente escolhe a variante e desloca o ladrilho em x (duas paredes vizinhas não mostram o
  mesmo pedaço). O `repeat` que as salas pedem continua em ladrilhos de 1,2 m (a textura divide por `WALL_SPAN` = 4; o `tiles()` do kit sabe
  disso pelo `userData.span`), então nenhuma sala precisou mudar.
- **A cantaria do capítulo 2 (`arch.ts`, `masonry`/`flagstones`)** ganhou o mesmo tom pintado (manchas e degraus de tom; a luz continua toda
  no relevo, nada pintado), os escorridos que nascem das juntas e o salitre (`wet`, pelo tema), e os escorridos longos agora nascem num ponto
  e somem num comprimento sorteado.

**2. A pátina (`src/scene/patina.ts`).** Por cima de toda pedra com textura (o `lambert` da alvenaria e do piso, o `reliefMat` da cantaria, o
chão molhado do `peso.ts`, e os clones do `perMeter`/`reliefPlaneMat`), um ajuste no shader, sem textura nova:
- **variação larga de tom no lugar do MUNDO** (manchas de 1 a 3 m e escorridos em pé, ±19%): a mesma textura numa parede de 15 m deixa de
  mostrar a repetição, e cada parede fica diferente da vizinha. Em pixel: o tom anda em degraus com o pontilhado preso ao pixel da própria
  textura (não escorrega com a câmera); de longe, onde o pixel da textura fica menor que o da tela, o degrau vira degradê (o pontilhado ali só
  cintilaria);
- **o pé da parede** (onde se pisa, se encosta e a umidade sobe): uma faixa mais suja com a borda de cima torta, só nas faces em pé (a normal
  vem das derivadas). Na pedra seca vai até 0,6 a 1,4 m; na MOLHADA (o capítulo 2) sobe até 1,2 a 2,1 m e deixa a linha clara do sal em
  cima: é o que mais dá ao capítulo 2 a cara própria de «pedra molhada». O motor diz onde é o chão (`setPatinaFloor`, chamado no `world.ts` ao
  pôr cada sala e no `connector.ts` para cada corredor; os materiais dos corredores agora são um jogo por tema E por altura do chão); sala que
  não passa por ali (vitrines, reserva) fica sem a faixa.
- Fica intocado: a gramática de puzzle (lousas, frases, soquetes, braseiros, tochas, placas) não usa esses materiais ou só muda de tom largo
  em pedra lisa; a escrita, a cal e os decalques à mão (`kit.soot`, `wear`, `damp`, os riscos de giz) estão por cima, como antes. A fuligem
  acima das chamas continua nos decalques das salas (a textura não sabe onde está a tocha).

**Custo no celular.** Texturas: menos objetos na placa (no fim de 8 salas do cap. 1, `verify_desempenho`: 1748 → 1444 texturas; a memória
igual, ~143 MB; +2 MB no começo, as texturas de 4,8 m feitas uma vez por tema) e menos texturas subidas ao chegar numa sala (145 a 248 em vez de
205 a 297). Gerar: cada textura de 256 px uma vez por tema e variante (milissegundos). Shader: um programa a mais por tipo de material (montado
no carregamento, como os outros: 0 materiais montados jogando), ~4 ruídos de valor por pixel, num alvo de ~200 a 280 linhas. O trabalho do
quadro em JS não muda (as diferenças de p95 entre antes e depois, nesta máquina, foram de ruído para os dois lados: as duas medidas, sem a
mudança e com ela, estouram o orçamento aqui).

**Testado:** `tsc`, `npm run build`, `npm run verificar` (tudo certo), `verify_desempenho` nas salas 1 a 8 (antes, de uma cópia limpa do
HEAD, e depois), capturas antes/depois no PC 1600 × 900 (Sala 8 com a abóbada, o corredor de entrada da Sala 4, a parede da Sala 4, a Sala 26,
a Sala 27 e o corredor de entrada dela), três vistas de longe (Salas 6, 11 e 28) e o celular deitado (844 × 390, toque). Os puzzles não foram
jogados (nada deles mudou).

## 190. As expressões do dado

Pedido do Pedro (12/12), depois de aprovar o dado talhado (§189): **o dado ganha EXPRESSÕES**. Muda a decisão antiga do §23/§51 (rosto neutro,
igual em todos os números; lá ficou a nota). Continua igual em todos os números (mudam só a cor dos olhos e os pontinhos da testa).

**As caras** (`src/scene/dierosto.ts`, só dados): pintadas à mão, pixel a pixel, no mesmo traço de ouro embutido com sombra do §189, uma grade de
caracteres por peça (as duas sobrancelhas, os dois olhos com as pálpebras de cima e de baixo, a boca com o queixo); nada sai de deformar o neutro
por fórmula. O dado é sério e um pouco seco: a diferença está na inclinação das sobrancelhas, na abertura das pálpebras e em um ou dois pixels
nas pontas da boca, nunca em olho de desenho animado. A lasca da sobrancelha direita está em todas.
- **neutro**: o rosto de sempre (o desenho do §189, sem mudança);
- **alegria**: sobrancelhas em arco, a pálpebra de baixo sobe (o olho sorri, a íris fica pela metade), as pontas da boca sobem 2 px;
- **medo / susto**: sobrancelhas altas em arco, o olho arregalado (a pálpebra fina, aberta nos cantos) com a pupila pequena, a boca num O curto;
- **curiosidade**: uma sobrancelha alta em arco e a outra reta e baixa (um olho abre, o outro aperta), as íris de lado, a boca curta puxada para um
  lado com uma ponta que sobe (o «hum?»);
- **tristeza**: as pontas de dentro das sobrancelhas sobem bem (a inclinação mais forte de todas), a pálpebra de cima cai do lado de fora, a íris
  olha para baixo, as pontas da boca descem 2 px;
- **desconfiança / raiva leve**: as sobrancelhas em V, baixas; a pálpebra de cima baixa e caída para dentro, a de baixo sobe 1 px; a boca um traço
  apertado com uma ponta torta para baixo;
- **sono**: sobrancelhas baixas e moles, pálpebras pela metade, a boca pequena entreaberta.

O rosto continua VIVO por cima de cada cara (`dietex.ts`, `exprFace`): as íris olham em volta (presas entre as duas pálpebras da cara), a pálpebra
de cima desce com o meio piscar e o sono (deixando sempre duas linhas de olho), as sobrancelhas sobem e descem 1 px (sem encostar nos pontinhos da
testa), a boca desliza e, falando, abre (o vão escuro sob o lábio de cima e o lábio de baixo na mesma curva; a boca do susto estica para baixo).
O olho fechado é o mesmo em todas as caras.

**A troca é um piscar** (`dielife.ts`): a cara pedida não aparece de uma vez; os olhos fecham (0,2 s, as gemas apagam junto, como no piscar de
sempre), a cara troca no meio e os olhos abrem com a cara nova. Dormindo, troca de olhos fechados. O dado da mão refaz o rosto na hora em que o olho
fecha ou abre, mesmo com o limite de ~15 trocas de textura por segundo (§106), para o piscar não cair entre duas trocas.

**O mapa evento → cara, num lugar só** (`src/scene/dieexpr.ts`, para o narrador ajustar sem mexer no motor; o motor só chama `life.mood('evento')`):

| Evento | Cara | Tempo | De onde vem |
|---|---|---|---|
| acendeu (o dado queima) | medo | 1,2 s | `ctx.sfx('ignite')`; a 1ª queimadura de todas não (o §27 a quer sem medo) |
| porta (abriu, pilar subiu) | alegria | 2,6 s | `ctx.sfx('door' / 'rise')` |
| erro (som de erro) | medo | 2,2 s | `ctx.sfx('error')` |
| recusa (A Casa recusou) | medo | 4 s | `ctx.recusa`: atravessa o escuro |
| placa (o dado pesado afundou) | curioso | 2 s | `ctx.sfx('plate')` |
| apagou (uma chama dele) | triste | 3 s | `ctx.sfx('burnout')` |
| achado (peça, gema, segredo, face nova do altar) | alegria | 3 s | `ctx.sfx`, `ctx.gem`, o altar |
| pergunta (da tremida até a resposta) | curioso | até a resposta | `quiz.ts` |
| acertou / errou / «não sei» | alegria / triste / desconfia | 3 / 3 / 2,6 s | `quiz.ts` |
| parado (o jogador sumiu: a conversa `idle`) | desconfia | 3,5 s | `CONVERSA` (o `CHAT` de `scene.ts`) |
| traduz (o desenho de uma palavra) | curioso | 2,4 s | `showSketch` |
| tremor (a passagem entre capítulos) | medo | 3 s | `passage.ts` |
| acordou (do cochilo) | curioso | 1,4 s | `dielife.ts` |
| tela inicial: «Novo jogo» / «Sair» | alegria / triste | 2 / 2,5 s | `titleMood` |
| cochilo (parado ~40 s; 30 s na tela inicial) | sono | enquanto dorme | `dielife.ts` |

E **as falas**: todo balão do dado (dieSay, dieTalk, as conversas, a pergunta) passa pela tabela `FALA`: a 1ª palavra da fala que estiver nela
decide a cara por 3 s (MEDO e FOGO → medo; ALEGRIA, ESPERANÇA → alegria; TRISTEZA, SAUDADE, FRIO, CAIR → triste; RAIVA, MENTIR, MENTIRA, DÚVIDA →
desconfia; a marca de PERGUNTA → curioso); as falas marcadas `joy` (as comemorações) fazem alegria. A cara mais nova manda. Nenhum texto, tempo de
cena ou som mudou.

**O dado no chão** só mostra rosto na abertura (o dado caído que acorda, `opening.ts`): abre os olhos com **sono**, pisca e acorda num **susto**,
pisca de novo e olha em volta **curioso** (os mesmos instantes de antes; só a cara de cada um e um piscar a mais, aos 1,38 s, para a troca). A
tela de carregamento passa a cara da vida dela (`loadart.ts`); o dado salvando (`SaveDie.tsx`) continua neutro.

**A regra das dicas (`HISTORIA.md`) continua:** nenhuma cara aponta para o Escrivão; diante dela, até a nota do cap. 5, a mais forte é a curiosa.

**Testes:** `__mdd.expr('alegria', 5)` põe uma cara; `__mdd.exprNow()` diz qual está à vista; `__mdd.exprSheet()` devolve a folha com todas lado a lado
(grande, e no tamanho do jogo: 64 e 32 px). Conferido no navegador: a troca só acontece com o olho fechado (amostrado quadro a quadro), as falas
com MEDO e com PERGUNTA dão medo e curioso, o cochilo dá sono; capturas do dado da mão alegre e assustado na recusa, no PC (1280 × 720) e no
celular deitado (844 × 390, toque). No celular (~200 linhas) a cara lê pelas sobrancelhas e pela boca; a pupila pequena do susto some e o olho
fica vazio, o que ainda lê como susto.

**Alegria mais contida (Pedro, 12/12, já publicado):** o neutro com as sobrancelhas 1 px mais altas e mais leves, a pálpebra de baixo 1 px mais
alta (a íris quase inteira) e um sorriso de canto (só a ponta direita da boca sobe 1 px); e mais curta: porta 2,6 → 1,8 s, achado 3 → 2,2 s,
acertou 3 → 2,4 s, falas `joy` 3 → 2,2 s.

**O rosto vivo: transições, graus e microexpressões (Pedro, 12/12).** As caras deixaram de ser quadros parados trocados no piscar:
- **dois graus por cara**, pintados à mão (`dierosto.ts`): o FORTE é o desenho acima (a alegria contida aprovada é a forte); o LEVE (`EXPR_LEVE`)
  é o padrão no tom do jogo e pode ter só algumas peças: alegria leve = o quase-sorriso (só a ponta direita da boca deixa de cair); medo leve = o
  sobressalto (sobrancelhas 2 px acima, olho 1 px mais aberto, boca curta); curioso leve = só o olhar de lado; triste leve = as pontas de dentro
  das sobrancelhas sobem um pouco, a íris olha para baixo, a boca cai mais larga; desconfia leve = a ponta de dentro desce 1 px, a pálpebra pesa 1
  px; sono leve = só as pálpebras pesam 2 px;
- **cada peça anda sozinha** (`RostoLook.pb/pe/pm`, `'cara:grau'`): sobrancelhas, olhos e boca vão da cara atual até a nova um grau por passo
  (~85 ms, de tamanho um pouco irregular), as sobrancelhas primeiro, a boca por último; de uma cara para outra, a velha desce até o neutro e a
  nova sobe (de alegria forte para desconfiança leve são 4 a 6 quadros diferentes, com peças de caras diferentes ao mesmo tempo: o meio da
  transição é desenhado, não interpolado). A volta ao neutro é gradual e mais lenta (130 ms por passo), cada peça soltando num instante;
- **o susto** (`brusco`: a recusa, o tremor) não anda: as sobrancelhas sobem sozinhas um instante (o TIQUE, 0,13 s) e o resto troca num piscar;
- **o grau por evento** fica no mapa (`dieexpr.ts`, `EVENTO[...].grau`): leve na maioria (acendeu, erro, placa, apagou, errou, «não sei»,
  traduz, acordou, «Novo jogo»), forte na porta, no achado, no acerto, na pergunta, no jogador sumido, no «Sair» e nos sustos;
- **o relance**: antes da cara, os olhos correm até o que causou a reação (a porta que abriu, o dado que acendeu ou pesou, a gema; no erro e na
  recusa, o que está à frente do jogador) e voltam (`life.relance`, projetado no `diehud.ts`); e um lampejo pequeno de sobrancelha antes de
  qualquer reação;
- **o repouso** (`REPOUSO` em `dieexpr.ts`): com tudo calmo há 8 s, de 16 a 45 s (sorteado) a boca vem ao quase-sorriso por 1,2 a 2,8 s e volta;
  com o jogador parado, a desconfiança cresce devagar (as sobrancelhas aos 12–20 s, os olhos 7–12 s depois, a boca 5–9 s depois, sorteados a
  cada parada; nunca na tela inicial) até o sono, que chega em dois graus (só as pálpebras, depois o rosto inteiro). O olhar que passeia, o
  olhar de canto, as sobrancelhas soltas e o suspiro do §80 continuam por cima;
- **a fala**: a boca já seguia o ritmo da escrita (as sílabas); a cara da fala agora entra devagar, 0,35 s depois do balão e a 170 ms por passo.
- O rosto pode se refazer até ~20 vezes por segundo (era 15). Testes: `__mdd.expr(cara, s, grau, brusco)`, `__mdd.glance(x, y)`, e a folha
  (`__mdd.exprSheet()`) mostra os dois graus. Conferido no navegador quadro a quadro (a alegria sobe b→o→boca em 5 passos; de alegria forte a
  desconfiança leve em 6; o susto: o tique só nas sobrancelhas e o resto de olho fechado; parado, a desconfiança chega nas sobrancelhas e depois
  nos olhos), um GIF do dado da mão no PC e capturas no celular deitado (844 × 390): ali o grau leve quase não se vê (é o esperado: ~200 linhas),
  o forte e o susto se leem.
