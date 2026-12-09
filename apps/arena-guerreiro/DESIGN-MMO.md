# Documento de design: MMO (a partir da Arena do Guerreiro)

> **Status:** rascunho pra discussão. Cada seção traz uma **proposta** e, quando há escolha
> real a fazer, um bloco **🟡 Decidir** com as opções. Quando algo for decidido, troque o
> bloco por **✅ Decidido** com a escolha. Nada aqui foi implementado ainda, exceto o que
> está marcado como **já existe**.

## Índice

1. [Visão e pilares](#1-visão-e-pilares)
2. [Classes](#2-classes)
3. [Nível e progressão](#3-nível-e-progressão)
4. [Combate](#4-combate)
5. [Itens e equipamento](#5-itens-e-equipamento)
6. [Drop (loot)](#6-drop-loot)
7. [Inventário e armazém](#7-inventário-e-armazém)
8. [Life skills (profissões de coleta)](#8-life-skills-profissões-de-coleta)
9. [Crafting](#9-crafting)
10. [Economia](#10-economia)
11. [Mundo](#11-mundo)
12. [Missões](#12-missões)
13. [Social: grupo, guilda, chat](#13-social-grupo-guilda-chat)
14. [PvP](#14-pvp)
15. [Morte e penalidades](#15-morte-e-penalidades)
16. [Monetização](#16-monetização)
17. [Plataforma e técnica](#17-plataforma-e-técnica)
18. [Primeira versão jogável (escopo mínimo)](#18-primeira-versão-jogável-escopo-mínimo)
19. [Fora do escopo por enquanto](#19-fora-do-escopo-por-enquanto)
20. [Lista de decisões em aberto](#20-lista-de-decisões-em-aberto)

---

## 1. Visão e pilares

MMO de ação no navegador, fantasia medieval, câmera isométrica fixa, visual pixel art com
modelos 3D esculpidos em código. Referências de sensação: Cabal/Metin (combate com combos,
refino de equipamento, guildas e guerra), Ragnarok/Tree of Savior (mundo colorido, classes
marcantes), com um combate mais fluido de jogo de ação.

**Pilares** (tudo que entrar no jogo tem que reforçar pelo menos um):

1. **Combate gostoso:** combos, skills, impacto, mobilidade. Jogar sozinho já é divertido.
2. **O equipamento aparece:** cada peça muda o visual. O item de fim de jogo *parece* de fim de jogo.
3. **Progressão com metas claras:** sempre tem um próximo nível, item, refino ou chefe.
4. **Jogar junto vale a pena:** grupo e guilda dão vantagem, mas solo é viável.

---

## 2. Classes

**Já existe:** 5 classes, cada uma com a sua arma, combos de chão e aéreos, e 4 skills.

| Classe | Arma | Papel | Recurso |
|---|---|---|---|
| Guerreiro | Montante (2 mãos) | Dano corpo a corpo em área | Fúria |
| Paladino | Espada + escudo | Tanque / suporte | Fé |
| Bárbaro | Machado de 2 mãos | Dano corpo a corpo explosivo | Fúria |
| Caçadora | Arco | Dano à distância | Foco |
| Mago | Cajado | Magia em área / controle | Mana |

**Proposta:**
- Cada classe ganha **8 a 10 skills** no total, liberadas por nível, e o jogador escolhe **6 pra
  barra**.
- No nível 30, uma **especialização** (subclasse) com 2 caminhos por classe. Exemplos:
  - Paladino: Guardião (tanque) ou Cruzado (dano sagrado).
  - Mago: Elementalista ou Arcanista.
- Recurso próprio por classe (mana, fúria, foco), no lugar do cooldown puro de hoje.

> 🟡 **Decidir:**
> - As 5 classes bastam pra lançar? Ou falta alguma, como um curandeiro de verdade ou um assassino com adagas?
> - Personagem com gênero escolhível, como a Caçadora hoje? Raças diferentes (humano, elfo, anão) ou só humanos?
> - Especialização no nível 30: sim ou não?

---

## 3. Nível e progressão

**Proposta:**
- **Nível máximo no lançamento: 50.** Expansões futuras sobem pra 60, 70… Um teto baixo no começo
  deixa o conteúdo mais denso e facilita o balanceamento.
- Curva de XP rápida até o 20 (aprender o jogo), média até o 40 e lenta do 40 ao 50 (fim de jogo).
- **Atributos:** Força, Agilidade, Inteligência, Vitalidade.
  - A cada nível, a classe ganha uma parte automática e o jogador distribui **3 pontos livres**.
  - Redistribuir custa ouro ou um item.
- **Árvore de habilidades:** 1 ponto por nível pra subir as skills (níveis 1 a 5) e liberar
  passivas.
- **Depois do nível máximo:** o progresso continua por refino de equipamento, itens lendários,
  chefes, ranking de PvP e conquistas.

> 🟡 **Decidir:**
> - Nível máximo: 50 (recomendado), 60, 99 (estilo Ragnarok) ou 120 (estilo Metin)?
> - Pontos livres de atributo: sim (mais customização) ou tudo automático (mais simples)?
> - Árvore de habilidades: sim ou não?

---

## 4. Combate

**Já existe:** combate de ação em tempo real, com combos de chão e aéreos, lançador, esquiva,
4 skills por classe, impact frames e inimigos que revidam.

**Proposta:**
- Mantém o combate de ação, **sem alvo travado** (você mira com a direção) e com um "aim assist" leve.
- Números de dano, crítico, esquiva perfeita (rolar na hora certa dá um bônus).
- Monstros com padrões legíveis: aviso antes do golpe, golpes de área marcados no chão.
- Chefes com fases.
- Estados: lento, atordoado, queimando, congelado, sangrando, com resistência a controle em
  chefes e no PvP.

> 🟡 **Decidir:** o combate continua 100% ação (habilidade do jogador), ou mistura com "clicar no
> alvo e auto-atacar" (mais tradicional e mais fácil no online)? **Recomendo continuar 100% ação**,
> que é o diferencial do jogo.

---

## 5. Itens e equipamento

**Já existe:**
- 9 espaços: arma, escudo, cabeça, peito, ombros, mãos, pernas, pés e costas. Cada peça muda o modelo.
- 4 raridades.
- Armas, escudos e capas em níveis com desenho próprio.

**Proposta:**
- **Raridades:** Comum (branco), Incomum (verde), Raro (azul), Épico (roxo) e Lendário (laranja).
  Cada uma tem mais atributos e um visual mais trabalhado.
- **Nível do item** (requisito pra equipar) e **conjuntos (sets)**: usar 2, 4 ou 6 peças do
  mesmo set dá bônus.
- **Atributos aleatórios:** o item tem atributos fixos (dano/defesa base) mais de 1 a 4 atributos
  sorteados, conforme a raridade. Exemplos: +crítico, +vida, +dano contra chefes, +velocidade de
  ataque.
- **Refino +0 a +15** (estilo Metin/Cabal):
  - **+1 a +5:** sempre dá certo.
  - **+6 a +10:** pode falhar e perder o material.
  - **+11 a +15:** pode falhar e cair de nível; pedras de proteção impedem a quebra.
  - A arma ganha brilho a partir do +7 e aura a partir do +12, porque o equipamento aparece.
- **Encaixes de gema:** até 3 por item, com gemas que dão atributos.
- **Vínculo:**
  - itens comuns a raros são negociáveis;
  - épicos ficam vinculados ao personagem quando equipados;
  - lendários de chefe ficam vinculados ao pegar.
- **Durabilidade:** o item gasta ao morrer e ao lutar, e consertar custa ouro (tira ouro da
  economia).
- **Aparência (transmog):** pode usar o visual de um item com os atributos de outro.

> 🟡 **Decidir:**
> - Refino com chance de falha e de quebrar? É emocionante e fonte de "dor", estilo coreano. Ou
>   refino garantido, mais caro?
> - Atributos aleatórios, ou itens sempre iguais (mais fácil de balancear e de entender)?
> - Durabilidade: sim ou não?
> - Transmog: sim, no lançamento ou depois?

---

## 6. Drop (loot)

**Proposta:**
- **Loot pessoal:** cada jogador vê e pega o próprio drop. Ninguém rouba item de ninguém, o que
  é importante no online.
- O item cai **no chão**, com brilho e um feixe de luz na cor da raridade.
  - **Ouro e materiais** são coletados automaticamente.
  - **Equipamento** você aperta pra pegar.
- **Tabela de drop por monstro:** ouro, materiais da área (couro do lobo, osso do esqueleto),
  equipamento do nível da área e uma chance pequena de item raro.
- **Chefes:** sempre dão pelo menos 1 item raro ou melhor, e têm uma lista de lendários próprios.
  - Esses lendários só caem desse chefe, então dá pra "farmar" um item específico.
- **Proteção contra azar:** cada chefe derrotado sem lendário aumenta um pouco a chance do próximo.
- **Ajuste pela diferença de nível:** monstros muito abaixo do seu nível quase não dão drop nem XP.
- **Grupo:** cada membro rola o próprio loot. Os itens de chefe têm sorteio por membro, sem
  "need/greed".

**Chance base por raridade:**

| Raridade | Monstro comum | Elite | Chefe |
|---|---|---|---|
| Comum | 20% | 40% | 100% |
| Incomum | 6% | 20% | 100% |
| Raro | 0,8% | 5% | 60% |
| Épico | 0,05% | 0,5% | 15% |
| Lendário | — | 0,02% | 3% (+ proteção contra azar) |

> 🟡 **Decidir:**
> - Loot pessoal (recomendado) ou compartilhado?
> - Equipamento coletado automaticamente ou só apertando?

---

## 7. Inventário e armazém

**Proposta:**
- **Mochila:**
  - começa com **40 espaços**;
  - aumenta até 100 com bolsas (crafting, drop ou loja);
  - itens empilháveis (poções, materiais) empilham até 999;
  - abas: Equipamento, Consumíveis, Materiais, Missão.
- **Armazém** na vila:
  - **100 espaços** compartilhados entre os personagens da mesma conta;
  - aumenta com ouro;
  - é o jeito de passar itens de um personagem pra outro.
- **Banco da guilda:** armazém compartilhado da guilda, com permissões por cargo (ver
  [seção 13](#13-social-grupo-guilda-chat)).
- **Ouro** por conta ou por personagem?

> 🟡 **Decidir:**
> - Armazém compartilhado entre personagens da conta: sim (recomendado) ou não?
> - Ouro por personagem ou por conta?

---

## 8. Life skills (profissões de coleta)

**Proposta:** todo personagem pode aprender todas as life skills, cada uma com nível próprio de
1 a 50, que sobe usando a skill.

| Life skill | O que faz | Onde |
|---|---|---|
| Mineração | Minério, pedras e gemas brutas | Veios nas montanhas e cavernas |
| Herbalismo | Ervas e flores | Campos e florestas |
| Lenhador | Madeira | Árvores marcadas |
| Esfolar | Couro e peles | Monstros-fera abatidos |
| Pesca | Peixes e tesouros raros | Rios, lagos e mar |

- Os pontos de coleta **reaparecem** com o tempo e são **pessoais** (no online, não tem briga por minério).
- Áreas de nível mais alto têm materiais melhores.
- Uma ferramenta por life skill (picareta, machadinha…), com níveis próprios.
- Cada coleta tem uma pequena chance de material raro.

> 🟡 **Decidir:**
> - Todo mundo pode tudo (recomendado), ou um limite (ex.: 2 de coleta + 2 de crafting)?
> - Pesca como minigame próprio, ou só esperar e apertar?

---

## 9. Crafting

**Proposta:** profissões de produção, também com nível de 1 a 50.

| Profissão | Produz | Usa |
|---|---|---|
| Ferraria | Armas de metal, placas, escudos | Minério, madeira, couro |
| Couraria | Armaduras de couro, bolsas, aljavas | Couro, linha |
| Alfaiataria | Robes, capas, chapéus | Tecido, ervas (tinta) |
| Alquimia | Poções, elixires, pedras de refino | Ervas, minério, gemas |
| Culinária | Comidas com buff temporário | Peixe, carne, ervas |
| Joalheria | Anéis, amuletos, lapidação de gemas | Gemas, metal precioso |

- **Receitas:** as básicas são aprendidas com o mestre da profissão na vila; as avançadas caem de
  monstros ou chefes, ou são compradas.
- **O item feito é competitivo, mas não melhor que o melhor drop:**
  - crafting chega até **Épico**;
  - **Lendário** só sai de chefe, ou de crafting com um material raro de chefe.
- **Qualidade:** o item feito pode sair "excelente" (atributo extra), com chance que sobe com o
  nível da profissão.
- **Desmontar:** transformar itens que não servem em materiais, pra nada ser inútil.
- **Anéis e amuleto** viram 3 espaços novos (2 anéis + 1 amuleto), sem visual, só atributos.
  Seria um motivo pra Joalheria existir.

> 🟡 **Decidir:**
> - Crafting existe? (recomendo sim, porque dá vida à economia)
> - Limite de profissões por personagem, ou todas?
> - Criar os espaços de anel e amuleto?

---

## 10. Economia

**Proposta:**
- **Moeda:** ouro (uma só, simples).
- **Fontes de ouro:** monstros, missões, vender itens pro NPC.
- **Sumidouros de ouro**, pra o ouro não inflacionar: conserto, refino, taxa do mercado, viagem
  rápida, aumento de armazém, redistribuir atributos.
- **Troca direta** entre jogadores, com janela dupla e confirmação.
- **Mercado (casa de leilões)** na vila, com taxa de 5% na venda.
- **Lojas de NPC:** poções básicas, equipamento comum, ferramentas e materiais básicos de crafting.

> 🟡 **Decidir:**
> - Mercado global entre jogadores (recomendado), ou só troca direta e "barraquinha" do jogador
>   (estilo Metin/Ragnarok)?
> - Uma segunda moeda (de evento, PvP, honra)?

---

## 11. Mundo

**Proposta:** mundo dividido em **zonas**, com carregamento curto entre elas. É mais simples de
fazer e, no online, cada zona vira um "canal".

| Zona | Nível | Conteúdo |
|---|---|---|
| Vila de Pedravale (hub) | — | Área segura: mercado, armazém, mestres de profissão, quadro de missões, arena de PvP |
| Campos Dourados | 1–10 | Slimes, lobos, javalis; tutorial; ervas e madeira |
| Floresta Sombria | 10–20 | Goblins, aranhas, ents; 1º chefe de mundo |
| Minas Abandonadas (masmorra) | 15–20 | Instância pra 1 a 5 jogadores; chefe Rei Goblin |
| Pântano / Ruínas | 20–30 | Esqueletos, mortos-vivos; minério médio |
| Montanhas Geladas | 30–40 | Yetis, lobos de gelo; zona de PvP aberto |
| Cidadela Caída (fim de jogo) | 40–50 | Masmorra difícil, chefes lendários, raide |

- **Masmorras instanciadas** pro grupo, com dificuldade normal e difícil.
- **Chefes de mundo** que aparecem em horários marcados, com evento pra todo mundo.
- **Viagem rápida** entre "pedras de teleporte" descobertas, pagando ouro.
- Montaria? (ver abaixo)

> 🟡 **Decidir:**
> - Zonas separadas (recomendado) ou mapa contínuo?
> - Nome do mundo, nomes das zonas e lore geral.
> - Montarias: sim (no nível 20?) ou não?

---

## 12. Missões

**Proposta:**
- **História principal:** uma linha de missões que leva do nível 1 ao 50 passando por todas as
  zonas, com chefes de capítulo.
- **Secundárias:** por zona; dão XP, ouro e itens.
- **Diárias e semanais:** do quadro de missões da vila (caçar, coletar, masmorra), com uma
  recompensa que ajuda no fim de jogo.
- **Tipos:** matar X, coletar Y, entregar, escoltar, falar com NPC, derrotar chefe.
- **Conquistas:** metas de longo prazo (matar 1000 lobos, refinar um +10) que dão títulos e
  cosméticos.

---

## 13. Social: grupo, guilda, chat

**Grupo:**
- até **5 jogadores**;
- XP dividida com bônus de grupo (+10% por membro extra);
- marcadores no mapa.

**Guilda:**
- Criar custa ouro e exige o nível 15.
- **Cargos:** Líder, Oficial, Membro, Recruta, com permissões configuráveis (convidar, expulsar,
  usar o banco).
- **Nível da guilda:** sobe com contribuição (missões de guilda, doação) e libera bônus para todos
  (+XP, +drop, mais vagas, mais espaço no banco).
- **Banco da guilda** com abas e registro de quem tirou o quê.
- **Brasão da guilda** que aparece na capa e no escudo dos membros.
- Guerra de guildas: ver [PvP](#14-pvp).

**Chat:** global (com limite de mensagens), local, grupo, guilda, sussurro, comércio, e lista de
amigos e de bloqueados.

> 🟡 **Decidir:**
> - Tamanho do grupo: 5 (recomendado) ou outro?
> - Tamanho máximo da guilda (ex.: 50, subindo com o nível)?
> - Brasão da guilda no equipamento: sim?

---

## 14. PvP

**Proposta:**
- **Duelo:** convite entre dois jogadores, em qualquer lugar fora da vila. Sem perda nenhuma.
- **Arena ranqueada** 1v1 e 3v3, com temporadas e recompensas (títulos, cosméticos, moeda de honra).
- **Zonas de PvP aberto** (Montanhas Geladas):
  - quem entra pode ser atacado;
  - os materiais são melhores;
  - matar dá honra.
- **Guerra de guildas:** uma guilda declara guerra à outra e os membros podem se atacar em
  qualquer zona de PvP. Tem placar.
- **Cerco ao castelo** (fim de jogo, semanal): as guildas disputam um castelo que dá bônus e
  imposto do mercado. Fica pra depois do lançamento.
- **Sem perda de equipamento ao morrer em PvP.** Alternativa: perder durabilidade.
- **Equilíbrio:** no PvP, o dano é reduzido e o controle tem resistência crescente.

> 🟡 **Decidir:**
> - PvP aberto em toda parte (estilo Metin, com punição pra quem mata muito), só em zonas
>   marcadas (recomendado), ou só duelo e arena?
> - Perder algo ao morrer em PvP?
> - Cerco ao castelo: entra no plano?

---

## 15. Morte e penalidades

**Proposta:**
- **Até o nível 10:** sem penalidade.
- **Depois:**
  - perde **10% de durabilidade** do equipamento;
  - perde **1 a 3% da XP do nível atual** (sem cair de nível).
- Renasce no último ponto de teleporte ou na vila.
- Um item, a "Pena da Fênix", deixa renascer no lugar.
- Outro jogador (Paladino) pode reviver.

> 🟡 **Decidir:** perder XP ao morrer, sim ou não? Só durabilidade é mais leve.

---

## 16. Monetização

> 🟡 **Decidir:**
> - É um jogo grátis? Com loja?
> - Se tiver loja, **recomendo só cosmético e conveniência**: visuais, montarias, mais espaço no
>   armazém. **Nada que dê poder** (sem pay-to-win).
> - Ou vai ser só um projeto pessoal, sem monetização?

---

## 17. Plataforma e técnica

- **Navegador**, PC como foco. No celular funciona com controles de toque, mas não é a prioridade?
- **Arquitetura:**
  - a **lógica do jogo** (regras, dano, IA, drop, itens) fica separada do **desenho na tela**
    desde já, pra poder ir pro servidor sem reescrever;
  - no online, o servidor manda em tudo e o cliente só mostra e envia comandos;
  - servidor em **Node.js + WebSocket** e banco **PostgreSQL**;
  - cada zona/canal é um processo.
- **Repositório próprio** quando o online começar. Este repositório só publica jogos estáticos.
- **Hospedagem paga** pro servidor (VPS, Fly.io, Railway…).

> 🟡 **Decidir:**
> - Celular é prioridade ou só PC?
> - Quando separar num repositório novo: já, ou só quando o online começar?

---

## 18. Primeira versão jogável (escopo mínimo)

O que a **v0.1 single-player** precisa ter pra provar o ciclo do jogo, antes de crescer:

- [ ] Vila pequena + Campos Dourados + 1 masmorra curta com chefe
- [ ] 4 tipos de monstro + 1 chefe, com IA e golpes próprios
- [ ] XP, nível até 10, atributos
- [ ] Drop pessoal com raridades; mochila de 40 espaços; armazém
- [ ] 1 life skill (Herbalismo) + 1 crafting (Alquimia → poções), pra validar o sistema
- [ ] Loja de NPC + ouro
- [ ] 5 missões da história + quadro com 3 diárias
- [ ] Save no navegador

Depois disso: **v0.2 online** (mesma vila e campos, vários jogadores, chat e grupo), e então a
expansão de conteúdo.

---

## 19. Fora do escopo por enquanto

- Cerco ao castelo, raide de 10+ jogadores, casas de jogador, pets de combate, sistema de
  casamento, eventos sazonais. Tudo isso fica pra depois do online estável.

---

## 20. Lista de decisões em aberto

| # | Tema | Pergunta | Recomendação |
|---|---|---|---|
| 1 | Classes | 5 bastam? Gênero/raças? Especialização no 30? | 5 + gênero escolhível; especialização sim |
| 2 | Nível | Máximo? | 50 no lançamento |
| 3 | Atributos | Pontos livres? Árvore de skills? | Sim / sim |
| 4 | Combate | 100% ação ou alvo travado? | 100% ação |
| 5 | Itens | Refino com quebra? Atributos aleatórios? Durabilidade? Transmog? | Quebra só no +11 em diante com proteção; aleatórios sim; durabilidade sim; transmog depois |
| 6 | Drop | Pessoal ou compartilhado? Auto-coletar? | Pessoal; ouro/material automático |
| 7 | Armazém | Compartilhado entre personagens? Ouro por conta? | Sim / por conta |
| 8 | Life skills | Todas pra todos? Pesca como minigame? | Todas; minigame simples |
| 9 | Crafting | Existe? Limite? Anéis/amuleto? | Sim; sem limite; sim |
| 10 | Economia | Mercado global? Segunda moeda? | Mercado sim; honra só no PvP |
| 11 | Mundo | Zonas ou contínuo? Nome/lore? Montaria? | Zonas; (você define); montaria no 20 |
| 12 | Social | Grupo de 5? Guilda máx.? Brasão no equipamento? | 5; 50 → 100; sim |
| 13 | PvP | Aberto, zonas ou só arena? Perda ao morrer? Castelo? | Zonas + arena + guerra; sem perda; castelo depois |
| 14 | Morte | Perde XP? | Leve (1–3%) a partir do 10 |
| 15 | Monetização | Grátis? Loja? | Só cosmético, se houver |
| 16 | Plataforma | Celular prioridade? Repositório novo quando? | PC primeiro; repositório novo no online |
