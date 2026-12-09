# Documento de design: MMO oldschool (a partir da Arena do Guerreiro)

> **Status:** rascunho pra discussão, já alinhado na direção **oldschool**. As referências são
> MMOs dos anos 2000, como Metin, Cabal e Ragnarok: **upar é difícil, tem muitas skills e buffs,
> o refino é arriscado, o drop é raro e a economia é dos jogadores.** As mecânicas são inspiradas
> nesses jogos; nomes, monstros, mundo e arte são nossos.
>
> Quando há escolha real a fazer, aparece um bloco **🟡 Decidir** com a recomendação. Quando algo
> for decidido, troque o bloco por **✅ Decidido**. Nada aqui foi implementado ainda, exceto o que
> está marcado como **já existe**.

## Índice

1. [Filosofia oldschool](#1-filosofia-oldschool)
2. [Reinos (facções)](#2-reinos-facções)
3. [Classes e doutrinas](#3-classes-e-doutrinas)
4. [Skills: lista completa](#4-skills-lista-completa)
5. [Evolução de skills](#5-evolução-de-skills)
6. [Buffs](#6-buffs)
7. [Nível, XP e atributos](#7-nível-xp-e-atributos)
8. [Combate](#8-combate)
9. [Itens e equipamento](#9-itens-e-equipamento)
10. [Refino](#10-refino)
11. [Bônus e pedras](#11-bônus-e-pedras)
12. [Drop](#12-drop)
13. [Inventário, armazém e comércio](#13-inventário-armazém-e-comércio)
14. [Consumíveis](#14-consumíveis)
15. [Life skills e produção](#15-life-skills-e-produção)
16. [Mundo, mapas e Pedras Corrompidas](#16-mundo-mapas-e-pedras-corrompidas)
17. [Missões](#17-missões)
18. [Montaria](#18-montaria)
19. [Grupo e guilda](#19-grupo-e-guilda)
20. [PvP, alinhamento e guerra](#20-pvp-alinhamento-e-guerra)
21. [Morte e penalidades](#21-morte-e-penalidades)
22. [Economia](#22-economia)
23. [Monetização](#23-monetização)
24. [Plataforma e técnica](#24-plataforma-e-técnica)
25. [Primeira versão jogável](#25-primeira-versão-jogável)
26. [Lista de decisões em aberto](#26-lista-de-decisões-em-aberto)

---

## 1. Filosofia oldschool

O que separa este jogo de um MMO moderno, e que deve guiar toda decisão:

1. **Upar é uma conquista.** O XP vem principalmente de matar monstros (grind), não de missões.
   Um personagem nível 90 é raro e respeitado.
2. **Muitas skills, muitos buffs.** Cada classe tem 2 doutrinas com 6 skills cada. Os buffs são
   parte da rotina, e algumas classes vivem de buffar os outros, o que cria dependência social.
3. **Risco de verdade:**
   - o refino pode destruir o item;
   - a morte tira XP;
   - quem mata inocentes pode derrubar equipamento ao morrer.
4. **Escassez:** livros de skill, pedras e itens com bons bônus são raros. Ter um item bom
   significa ter trabalhado ou negociado muito por ele.
5. **A economia é dos jogadores:** a loja do NPC só vende o básico. O resto se compra e vende de
   jogador pra jogador, nas barracas da cidade.
6. **Pouca mão na roda:** sem marcador dourado pra tudo, sem viagem instantânea grátis, sem nível
   que sobe sozinho. Tem tutorial, mas curto.
7. **O social é necessário:** grupo pra Pedra Corrompida e chefe, guilda pra guerra, buffer pra
   upar mais rápido.

---

## 2. Reinos (facções)

**Proposta:** 3 reinos rivais, como no oldschool. O jogador escolhe um ao criar a conta, e todos os
personagens da conta ficam no mesmo reino.

| Reino | Cor | Tema |
|---|---|---|
| Reino de Aurelia | Vermelho | Cavaleiros, fé, montanhas |
| Reino de Valdrun | Amarelo | Nortenhos, machados, gelo |
| Reino de Sylmar | Azul | Florestas, arqueiros, magia |

- Cada reino tem **cidade inicial e 2 mapas iniciais próprios**. Os mapas do meio são compartilhados.
- Entrar em mapa de outro reino = **PvP livre** contra você.
- **Guerra de reinos** semanal, com evento e bônus pro vencedor (ver [PvP](#20-pvp-alinhamento-e-guerra)).
- O chat global é por reino. Jogadores de outro reino aparecem com o nome na cor dele.

> 🟡 **Decidir:** 3 reinos (recomendado, o coração do PvP oldschool), ou um mundo só, sem facções?

---

## 3. Classes e doutrinas

**Já existe:** 5 classes jogáveis, com arma própria, combos e 4 skills cada.

Todo personagem começa com as **skills básicas da classe**. No **nível 5**, escolhe uma das 2
**doutrinas**. A escolha é permanente; mudar só com um item raro, o "Pergaminho do Esquecimento".

| Classe | Doutrina A | Doutrina B |
|---|---|---|
| Guerreiro | **Lâmina:** dano em área, buffs ofensivos | **Fortaleza:** tanque, provocar, defesa |
| Paladino | **Cruzado:** dano sagrado, buffs de arma | **Guardião:** suporte, cura e buffs de grupo |
| Bárbaro | **Fúria:** berserker, velocidade, roubo de vida | **Totem:** totens no chão, maldições, controle |
| Caçadora | **Atiradora:** dano à distância, crítico | **Sombra:** veneno, armadilhas, invisibilidade |
| Mago | **Elemental:** fogo, gelo e raio em área | **Arcano:** escudos, teleporte, maldições, buffs de mana |

### Dois tipos de arma por classe

Cada classe tem **2 tipos de arma**, cada um com o seu jeito de lutar. Cada tipo "combina" com uma
doutrina, mas as duas armas podem ser usadas por qualquer doutrina da classe.

#### Regras de equilíbrio entre as duas armas

Nenhuma das duas é "a normal". As duas seguem as mesmas 4 regras:

1. **Mesmo orçamento de poder:** numa luta de referência (bando de monstros do mesmo nível e um
   chefe), o dano total das duas armas fica dentro de **±5%**. A diferença está em *como* o dano
   sai (rápido/lento, área/alvo único), não em *quanto*.
2. **Cada arma tem 1 propriedade especial exclusiva**, que a outra não tem.
3. **Cada arma tem 1 fraqueza clara**, que a outra não tem.
4. **Cada arma é a melhor escolha em alguma situação:** área × alvo único, grind × chefe, PvE × PvP,
   mobilidade × força bruta. Nenhuma ganha em tudo.

#### As 10 armas

| Classe | Arma | Velocidade | Alcance | Dano por golpe | ⭐ Especial (exclusivo) | ⚠ Fraqueza | 🏆 Melhor em |
|---|---|---|---|---|---|---|---|
| Guerreiro | **Montante** (2 mãos) | Média | Médio, em arco largo | Alto | **Corte Amplo:** os golpes acertam um arco bem largo à frente; +10% de crítico | Não atordoa nem quebra defesa: zero controle | Grind de bandos (área) |
| | **Martelo de guerra** (2 mãos) | Lenta | Curto | Muito alto | **Esmagar:** chance de atordoar e cada golpe tira 5% da defesa do alvo (acumula até 3×) | Área estreita; erra mais contra alvos ágeis | Chefes e PvP (alvo único e controle) |
| Paladino | **Espada + escudo** | Rápida | Curto | Médio | **Contragolpe:** depois de bloquear, o próximo golpe é crítico garantido; +5% de crítico | Rende menos contra armadura pesada | Dano constante e duelo |
| | **Maça + escudo** | Média | Curto | Alto | **Impacto Sagrado:** +10% de penetração e +20% de dano contra mortos-vivos e demônios | Menos crítico e menos velocidade | Mapas de mortos-vivos/demônios e tanque |
| Bárbaro | **Machado grande** (2 mãos) | Lenta | Médio | Muito alto | **Golpe Devastador:** o 3º golpe do combo racha o chão (área e derruba) | Sem roubo de vida; fica exposto entre golpes | Burst e área |
| | **Dois machados** | Muito rápida | Curto | Baixo | **Frenesi:** cada golpe acumula +2% de velocidade de ataque (até 10×), chance de sangramento e 2% de roubo de vida | Precisa ficar colado; rende mal contra defesa alta | Alvo único sustentado |
| Caçadora | **Arco** | Rápida | Longo | Médio | **Tiro em Movimento:** atira andando sem penalidade; skills em leque ganham +1 flecha | As flechas não perfuram; dano por flecha menor | Mobilidade, *kiting* e grind |
| | **Besta** | Lenta | Muito longo | Muito alto | **Virote Perfurante:** atravessa alvos, ignora 15% da defesa, +30% de dano crítico | Para pra mirar e recarrega a cada 4 disparos | Chefes e tiro de longe no PvP |
| Mago | **Cajado** (2 mãos) | Lenta (conjurar) | Longo | Alto | **Amplificação:** magias de área 25% maiores e +10% de ataque mágico | Conjura mais devagar e gasta mais mana | Limpar bandos |
| | **Varinha + orbe** | Rápida (conjurar) | Médio | Médio | **Orbe Vivo:** o orbe solta um projétil automático a cada 3 magias; +15% de MP máximo e regeneração | Área menor e menos dano por magia | Alvo único, mobilidade e suporte (Arcano) |

- Os valores (%, acúmulos) são o ponto de partida. Eles serão ajustados nos testes, mantendo a
  regra 1 (mesmo orçamento).
- **O visual acompanha:** o especial de cada arma tem efeito próprio. O Esmagar racha o chão, o
  Frenesi deixa rastro vermelho, o Orbe Vivo gira em volta da mão.

- **Encaixe com a doutrina** (sugestão): cada doutrina tem uma passiva de **Maestria** que dá +10%
  de dano nas skills e +5% de velocidade de ataque **com a arma que combina com ela**:
  - Lâmina com Montante, Fortaleza com Martelo;
  - Cruzado com Espada, Guardião com Maça;
  - Fúria com Dois machados, Totem com Machado grande;
  - Atiradora com Arco, Sombra com Besta;
  - Elemental com Cajado, Arcano com Varinha + orbe.
  
  Assim existe a combinação "certa", mas quem quiser fugir dela pode.
- **As skills funcionam com as duas armas** (a animação se adapta). Só os combos do ataque básico
  mudam de uma arma pra outra.
- **Custo de produção:** cada tipo novo precisa de modelos em todos os níveis, combos de chão e do
  ar e ajustes nas animações das skills. Por isso as armas parecidas dividem a base:
  - **Baratas (dividem os golpes):** Maça com Espada (mesmos golpes de uma mão), Martelo com
    Montante (mesmos golpes de 2 mãos, mais lentos).
  - **Médias:** Besta (mira e recarga próprias, o resto igual ao arco).
  - **Caras (golpes novos):** Dois machados e Varinha + orbe.
- **Ordem sugerida:** lançar com a 1ª arma de cada classe, que já existe, e acrescentar as segundas
  por fases. Primeiro as baratas (Maça e Martelo), depois a Besta e por último as caras.

> 🟡 **Decidir:**
> - A arma é livre com Maestria de bônus (recomendado) ou presa à doutrina (Fúria **só** usa dois
>   machados)?
> - As duplas da tabela estão boas, ou troca alguma? Por exemplo, o Guerreiro com Alabarda no lugar
>   do Martelo.

- **Gênero escolhível** em todas as classes. O visual da classe se adapta.
- **Recursos:** Vida (HP) e Mana (MP) pra todas as classes, como no oldschool. Todas as skills
  gastam mana. Uma classe forte em buff fica sem mana se não tomar poção.

> 🟡 **Decidir:**
> - As 5 classes com 2 doutrinas cada bastam pro lançamento?
> - Gênero escolhível: sim?
> - Raças: só humanos (recomendado, mais simples) ou humano/elfo/anão por reino?

---

## 4. Skills: lista completa

Cada doutrina tem **6 skills**. Legenda: ⚔ ataque · 🛡 defesa · ✨ **buff** · ☠ debuff/maldição ·
🎯 controle. Os nomes são provisórios.

### Guerreiro

| Lâmina | Tipo | Efeito |
|---|---|---|
| Golpe Triplo | ⚔ | 3 cortes rápidos à frente |
| Redemoinho de Aço | ⚔ | Gira com o montante, dano em volta |
| Investida | ⚔🎯 | Avança e atordoa o primeiro inimigo |
| Lâmina Celestial | ⚔ | Onda de corte em linha longa |
| **Aura da Lâmina** | ✨ | +dano corpo a corpo, brilho azul no montante (3 min) |
| **Sede de Sangue** | ✨ | +velocidade de ataque e roubo de vida, mas drena HP (2 min) |

| Fortaleza | Tipo | Efeito |
|---|---|---|
| Golpe de Ombro | ⚔🎯 | Empurra e derruba |
| Montante Sísmico | ⚔🎯 | Crava no chão: dano em área e lentidão |
| Provocar | 🎯 | Puxa todos os monstros próximos pra você |
| Postura de Contra-ataque | 🛡 | 3 s: reflete parte do dano recebido |
| **Pele de Ferro** | ✨ | +defesa grande e imunidade a derrubar (3 min) |
| **Grito de Guerra** | ✨ | Buff de grupo: +ataque pros aliados próximos (1 min) |

### Paladino

| Cruzado | Tipo | Efeito |
|---|---|---|
| Golpe Sagrado | ⚔ | Golpe que explode em luz |
| Julgamento | ⚔🎯 | Coluna de luz no alvo, lança pro alto |
| Consagração | ⚔ | Área sagrada que fere com o tempo |
| Aurora | ⚔ | Onda de luz em leque |
| **Espada Flamejante** | ✨ | A arma causa dano extra de fogo sagrado (3 min) |
| **Fervor** | ✨ | +crítico e +velocidade de ataque (2 min) |

| Guardião | Tipo | Efeito |
|---|---|---|
| Cura | ✨ | Cura um aliado ou a si mesmo |
| **Bênção da Proteção** | ✨ | Buff em outro jogador: +defesa (5 min) |
| **Bênção da Coragem** | ✨ | Buff em outro jogador: +ataque e +crítico (5 min) |
| **Bênção da Celeridade** | ✨ | Buff em outro jogador: +velocidade de movimento e ataque (5 min) |
| Escudo Divino | 🛡 | Invulnerável por poucos segundos |
| Muralha de Fé | 🛡 | Área onde os aliados recebem menos dano |

> O **Guardião é o "buffer" do jogo:** muita gente vai pedir buff na cidade e nas áreas de grind.
> Isso cria a dependência social clássica do oldschool.

### Bárbaro

| Fúria | Tipo | Efeito |
|---|---|---|
| Machado Giratório | ⚔ | Arremessa o machado, que corta na ida e na volta |
| Salto Devastador | ⚔🎯 | Salta no alvo e esmaga em área |
| Terremoto | ⚔🎯 | Racha o chão à frente |
| Grito Feroz | ☠ | Inimigos próximos perdem defesa |
| **Fúria** | ✨ | +dano e +velocidade de ataque; recebe mais dano (2 min) |
| **Sangue Quente** | ✨ | +velocidade de movimento e regeneração de HP em combate (3 min) |

| Totem | Tipo | Efeito |
|---|---|---|
| Totem de Guerra | ✨ | Totem no chão: +ataque pros aliados na área |
| Totem de Pedra | 🎯 | Totem que atordoa em pulsos |
| Maldição da Fraqueza | ☠ | Alvo causa menos dano |
| Rugido do Urso | 🎯 | Medo: os inimigos fogem por 2 s |
| Pancada Ancestral | ⚔ | Golpe pesado que espalha espíritos |
| **Pele de Urso** | ✨ | +HP máximo e +resistência (5 min) |

### Caçadora

| Atiradora | Tipo | Efeito |
|---|---|---|
| Tiro Triplo | ⚔ | 3 flechas em leque |
| Chuva de Flechas | ⚔ | Área cheia de flechas |
| Flecha Perfurante | ⚔ | Atravessa todos em linha |
| Flecha Explosiva | ⚔ | Explode no impacto |
| **Olho de Águia** | ✨ | +alcance e +crítico (3 min) |
| **Passo do Vento** | ✨ | +velocidade de movimento e esquiva (3 min) |

| Sombra | Tipo | Efeito |
|---|---|---|
| Flecha Envenenada | ☠ | Veneno que fere com o tempo |
| Armadilha de Espinhos | 🎯 | Prende quem pisa |
| Disparo Atordoante | 🎯 | Atordoa o alvo |
| Névoa | 🎯 | Área que cega e reduz a precisão inimiga |
| Marca do Caçador | ☠ | Alvo marcado recebe mais dano de todos |
| **Furtividade** | ✨ | Fica invisível até atacar (1 min) |

### Mago

| Elemental | Tipo | Efeito |
|---|---|---|
| Bola de Fogo | ⚔ | Projétil que explode |
| Nova Gélida | ⚔🎯 | Congela em volta |
| Corrente de Raios | ⚔ | Raio que pula entre alvos |
| Meteoro | ⚔ | Grande área, demora a cair |
| **Armadura de Gelo** | ✨ | +defesa; quem bate fica lento (3 min) |
| **Foco Elemental** | ✨ | +dano mágico (3 min) |

| Arcano | Tipo | Efeito |
|---|---|---|
| Orbe Arcano | ⚔ | Orbe lento que fere tudo no caminho |
| Teleporte Curto | 🛡 | Pisca alguns metros |
| Maldição do Silêncio | ☠ | Alvo não usa skills por 3 s |
| Invocar Familiar | ⚔ | Criatura arcana luta ao seu lado (1 min) |
| **Escudo Mágico** | ✨ | Absorve dano usando mana (3 min) |
| **Clareza** | ✨ | Buff em outro jogador: +regeneração de mana (5 min) |

**Total: 60 skills de doutrina, 24 delas buffs**, fora as skills básicas da classe e as de guilda,
montaria e life skills.

---

## 5. Evolução de skills

Sistema em 4 estágios: o "sobe com ponto" até um nível, depois tem que **caçar livros e pedras**.

| Estágio | Níveis | Como sobe | Dificuldade |
|---|---|---|---|
| **Normal** | 1 a 19 | 1 ponto de skill por nível do personagem (a partir do 5) | Fácil |
| **Mestre** | M1 a M10 | Ler **Livros de Técnica** (1 por skill); 1 leitura a cada 24 h; o livro pode falhar | Médio: os livros caem de Pedras Corrompidas e monstros nível 30+ |
| **Grão-Mestre** | G1 a G10 | Usar **Pedras da Alma**; cada tentativa custa um pouco de alinhamento (ver PvP); pode falhar | Difícil: as pedras caem em mapas de nível 60+ |
| **Perfeito** | P | Missão especial por skill + item raríssimo de chefe | Muito difícil (fim de jogo) |

- Cada estágio aumenta **muito** o efeito: um buff "Perfeito" dura mais e é bem mais forte.
- Ao chegar no nível 20 com pontos, a skill vira M1 automaticamente.
- **Pontos de skill:** 1 por nível, do 5 ao 99. Não dá pra maximizar tudo: o jogador escolhe quais
  skills levar a Mestre, o que define a "build".
- **Visual:** a skill ganha efeitos mais caprichados conforme sobe (aura maior, mais partículas).
  É o pilar "o progresso aparece".

> 🟡 **Decidir:**
> - Livro de Técnica com limite de 1 leitura por dia: sim (oldschool) ou sem limite?
> - Usar a Pedra da Alma custa alinhamento: sim (cria a "dor" clássica) ou não?

---

## 6. Buffs

Os buffs são centrais. Regras:

- **Duração longa** (1 a 5 minutos, aumentando com o estágio da skill) e **custo de mana alto**.
- **Buffs do mesmo tipo não se somam:** fica o mais forte. Tipos diferentes se somam.
- **Ícones na tela** com o tempo restante. Avisa quando vai acabar.
- **Buffs em outros jogadores:**
  - Bênçãos do Guardião, Clareza do Mago e Grito/Totem de grupo.
  - Dá pra buffar **qualquer jogador**, não só do grupo. "Buffar na cidade" é tradição oldschool.
- **Remoção:** Maldições e algumas skills de PvP podem remover 1 buff do alvo.
- **Fontes de buff:**

| Fonte | Exemplos | Soma com skill? |
|---|---|---|
| Skills | Aura da Lâmina, Bênçãos, Fúria | — |
| Poções de atributo | Poção de Ataque, de Defesa, de Velocidade (verde), de Crítico | Sim |
| Elixires raros | Elixir do Dragão (+ataque e +defesa por 30 min) | Sim |
| Comida | Peixe grelhado (+regeneração), Ensopado (+HP máx.) | Sim |
| Itens de XP/drop | Anel da Experiência (+50% XP por 1 h), Luva do Ladrão (+drop) | Sim |
| Guilda | Skills de guilda (durante guerra) | Sim |
| Evento | Bênção do Reino (vencedor da guerra de reinos) | Sim |

---

## 7. Nível, XP e atributos

**Nível máximo: 99** no lançamento. Uma expansão futura pode subir pra 120.

**A curva é dura** (tempo estimado jogando ativamente, sem buffs de XP):

| Faixa | Tempo pra atravessar |
|---|---|
| 1 → 10 | ~1 hora |
| 10 → 30 | ~15 horas |
| 30 → 50 | ~60 horas |
| 50 → 75 | ~250 horas |
| 75 → 90 | ~600 horas |
| 90 → 99 | ~1000+ horas (meta de anos pra quase todos) |

- **O XP vem do grind:** matar monstros dá a maior parte. As missões dão pouco XP e servem pra
  outras recompensas.
- **Diferença de nível:**
  - um monstro muito abaixo de você (−15 ou mais) dá quase nada;
  - um monstro acima de você dá bônus, mas é perigoso.
- **Bônus de grupo:** XP extra ao caçar em grupo (ver [seção 19](#19-grupo-e-guilda)).
> 🟡 **Decidir:**
> - Nível máximo 99 (recomendado) ou 120?
> - A curva acima está dura o suficiente, ou demais?

### Atributos: primários × secundários

A regra que evita confusão: **primários são os 4 que o jogador distribui. Secundários são todo o
resto e saem dos primários, do equipamento e dos buffs.** Os números de dano usam só os
secundários. Os primários nunca entram direto numa fórmula de dano; eles alimentam os secundários.

#### Primários (4)

| Primário | Sigla | O que alimenta |
|---|---|---|
| **Vitalidade** | VIT | HP máximo, regeneração de HP, defesa |
| **Inteligência** | INT | MP máximo, regeneração de MP, ataque mágico, **força dos buffs e das curas**, resistência mágica |
| **Força** | FOR | Ataque físico corpo a corpo, peso/limite de carga |
| **Destreza** | DES | Precisão, esquiva, ataque à distância (arco/besta), velocidade de ataque |

- Todo personagem começa com valores base por classe. Exemplo: o Guerreiro começa com mais FOR e
  VIT, o Mago com mais INT.
- **3 pontos por nível** pra distribuir à mão, **limite de 90 por primário**.
- Redistribuir só com o "Pergaminho da Renovação" (raro), 1 ponto por uso.
- **De onde vêm os primários:** só dos pontos distribuídos e da base da classe. **Equipamento e
  bônus não dão primário.** Fica claro que o primário é a "build" do personagem e o resto é
  equipamento. A única exceção são buffs raros de evento, que dão +primário com um ícone próprio.

#### Secundários

São muitos, então ficam agrupados. **Itens, bônus, pedras, refino e buffs só mexem em
secundários.**

| Grupo | Secundário | Vem de (primário) | Também vem de | Limite |
|---|---|---|---|---|
| **Ataque** | Ataque físico | FOR (corpo a corpo) / DES (distância) | Arma, refino, bônus, buff | — |
| | Ataque mágico | INT | Arma, refino, bônus, buff | — |
| | Velocidade de ataque | DES (pouco) | Bônus, poção, buff | +100% |
| | Chance de crítico | DES (pouco) | Bônus, pedra, buff | 50% |
| | Dano crítico | — | Bônus | +150% |
| | Precisão | DES | Bônus, pedra | — |
| | Penetração (ignora defesa) | — | Bônus, pedra | 40% |
| | Dano contra espécie (monstro, morto-vivo, animal, demônio, jogador) | — | Bônus | +50% cada |
| | Dano de skill / Dano de ataque básico | — | Bônus | +50% |
| **Defesa** | HP máximo | VIT | Armadura, bônus, buff | — |
| | Defesa física | VIT (pouco) | Armadura, refino, bônus, buff | — |
| | Resistência mágica | INT (pouco) | Armadura, bônus | 60% |
| | Esquiva | DES | Bônus, pedra, buff | 40% |
| | Bloqueio (com escudo) | — | Escudo, bônus | 40% |
| | Resistências (fogo, gelo, raio, veneno, flecha, espada…) | — | Bônus, pedra | 60% cada |
| | Redução de dano crítico recebido | — | Bônus | 50% |
| **Recurso** | MP máximo | INT | Bônus, buff | — |
| | Regeneração de HP / MP | VIT / INT | Bônus, comida, buff | — |
| | Roubo de vida / Roubo de mana | — | Bônus, buff | 10% |
| **Utilidade** | Velocidade de movimento | — | Bônus, poção, buff, montaria | +60% |
| | Velocidade de conjuração | INT (pouco) | Bônus, buff | +50% |
| | Bônus de XP / de drop / de ouro | — | Itens de XP/drop, evento, guilda | — |
| | Chance de atordoar / desacelerar / envenenar | — | Arma (ex.: Maça), bônus | 20% |
| | Força de buff e cura | INT | Bônus | +50% |

- **Os limites valem pro total**, depois de somar tudo. Assim ninguém fica imortal nem com 100% de
  crítico.
- **No PvP, alguns limites são mais baixos** (ex.: esquiva no máximo 25%) e existe "resistência
  contra jogador".

#### Ordem de cálculo

Sempre a mesma, pra não ter ambiguidade:

1. **Base da classe + primários distribuídos** → primários finais (+ buff raro de evento, se houver).
2. **Primários → secundários base** (fórmulas fixas por classe; ex.: HP = base da classe +
   VIT × 40 + nível × 12).
3. **+ Equipamento:** ataque/defesa base do item × multiplicador do refino.
4. **+ Bônus dos itens e pedras** (valores planos e percentuais).
5. **+ Buffs e consumíveis** (do mesmo tipo, vale só o mais forte).
6. **Aplicar os limites** de cada secundário.
7. **Dano final** = (ataque × multiplicador da skill) × (1 + bônus percentuais) × (1 − defesa
   efetiva do alvo após penetração) × crítico × resistências.

> 🟡 **Decidir:**
> - Equipamento nunca dá primário (recomendado, separação limpa) ou alguns itens raros dão
>   +FOR/+INT, como no oldschool?
> - Os limites da tabela estão bons?

---

## 8. Combate

**Já existe:** combate de ação com combos, lançador, aéreo, esquiva e impacto.

**Proposta oldschool:**
- **Monstros em bandos** e muitos **agressivos**: puxar 10 a 20 monstros e limpar com skill de área
  é o jeito de upar. O Guerreiro/Lâmina e o Mago/Elemental brilham nisso.
- **Clicar segurado ataca sem parar** (o "auto-ataque" de segurar o botão), além dos combos.
- **Poção no atalho** (teclas 1 a 4 pra poções, F1 a F4 pras skills).
- **Atributos de combate:** precisão vs. esquiva (o golpe pode errar), crítico, penetração
  (ignora defesa), bloqueio (escudo), resistências por elemento e **dano contra espécie** (+dano
  em mortos-vivos, animais, demônios), como no oldschool.
- **Monstros com espécie e elemento:** dá motivo pra ter equipamento diferente por mapa.

---

## 9. Itens e equipamento

**Já existe:**
- 9 espaços com visual: arma, escudo, cabeça, peito, ombros, mãos, pernas, pés e costas;
- armas, escudos e capas com desenho por nível.

**Proposta:**
- **Espaços extras sem visual:** colar, brincos, bracelete e 2 anéis (só atributos).
- **Conjuntos por nível:** cada classe tem um conjunto de equipamento a cada 10 níveis (1, 10, 20…
  90), com desenho próprio que fica mais imponente.
  - Os conjuntos de nível alto são **raros de drop**.
  - Até o nível 30 se compra no NPC; depois, só drop e comércio.
- **Itens com nome** (únicos de chefe), com visual exclusivo.
- **Restrição:** classe e nível mínimo. Alguns itens exigem também doutrina ou atributo mínimo.
- **O valor está no refino e nos bônus** (seções 10 e 11). Raridade por cor existe, mas o que
  diferencia um item "endgame" de verdade é o **+9 com 5 bônus bons**.

---

## 10. Refino

O refino é feito pelo **Ferreiro** na cidade. Cada nível precisa de **ouro + materiais** (que caem
de monstros e Pedras Corrompidas).

| Refino | Chance de sucesso | Se falhar |
|---|---|---|
| +0 → +1 | 95% | **O item é destruído** |
| +1 → +2 | 90% | Destruído |
| +2 → +3 | 85% | Destruído |
| +3 → +4 | 75% | Destruído |
| +4 → +5 | 65% | Destruído |
| +5 → +6 | 50% | Destruído |
| +6 → +7 | 35% | Destruído |
| +7 → +8 | 20% | Destruído |
| +8 → +9 | 10% | Destruído |

- **Pergaminho de Bênção** (raro): com ele, a falha não destrói o item. Ele só **volta 1 nível**.
- **Pergaminho do Ferreiro-Mestre** (muito raro): aumenta a chance em +10%.
- **Visual do refino:** a arma brilha a partir do +7 e ganha aura e partículas no +9.
- Cada nível de refino aumenta muito o ataque/defesa base. **Um +9 é status.**

> 🟡 **Decidir:** falha destrói o item (oldschool puro, recomendado) ou só volta nível?

---

## 11. Bônus e pedras

**Bônus (atributos aleatórios):**
- Um item pode ter **até 5 bônus**, por exemplo: +HP máx., +crítico, +penetração, +dano contra
  monstros, +velocidade de ataque, +resistência a flecha.
- **Os bônus são sempre atributos secundários**, nunca primários (ver
  [Atributos](#atributos-primários--secundários)). Cada espaço de equipamento tem a sua lista de
  bônus possíveis: a arma sorteia bônus de ataque, a armadura de defesa, as joias de
  recurso/utilidade.
- O item novo vem sem bônus, ou com 1 ou 2, se tiver sorte no drop.
- **Pedra de Adição:** adiciona 1 bônus aleatório. Pode falhar.
- **Pergaminho de Encantamento:** sorteia de novo **todos** os bônus do item. É o grind de "bônus
  perfeito".
- Cada bônus tem um valor sorteado dentro de uma faixa (+crítico 1 a 10%).

**Pedras (encaixes):**
- Arma e armadura têm **até 3 encaixes**.
- **Pedras** caem das Pedras Corrompidas: Pedra do Crítico, da Penetração, da Esquiva, da Vida…
  - Cada uma tem nível de +0 a +4, refinada no Alquimista com chance de falha.
- Colocar pedra é permanente. Tirar destrói a pedra.

---

## 12. Drop

**Proposta oldschool:**
- O item cai **no chão**.
  - **Dono temporário:** por **10 segundos** o item é de quem deu mais dano (ou do grupo dele).
    Depois fica livre pra qualquer um, então ser rápido importa.
  - O ouro também cai no chão e se pega andando por cima.
- **Chance baixa:**

| O quê | Chance aproximada |
|---|---|
| Ouro | Quase sempre |
| Poções, materiais comuns | Comum |
| Equipamento do nível do mapa | ~1% por monstro |
| Livro de Técnica | ~0,1% em monstros 30+; mais alto em Pedras Corrompidas |
| Pedras (encaixe) | Só de Pedras Corrompidas e chefes |
| Pedra da Alma | ~0,05% em mapas 60+ |
| Item com nome (chefe) | 2 a 10% por chefe |

- **Chefes** têm respawn longo (2 a 8 horas, com variação) e são disputados. Quem estiver lá
  ganha, e isso gera conflito e PvP. É o oldschool.
- **Sem proteção contra azar.** Isso é deliberado: a raridade faz parte do valor.
- **Penalidade por diferença de nível:** monstros muito abaixo de você não derrubam nada de valor.

> 🟡 **Decidir:** drop com dono por 10 s e depois livre (recomendado), ou só do dono?

---

## 13. Inventário, armazém e comércio

- **Inventário em grade com tamanhos:**
  - poções e pedras ocupam 1 quadrado; armas ocupam 1×3 e armaduras 2×2;
  - **45 quadrados** no início, até 90 com expansão (item raro ou missão);
  - organizar a mochila faz parte da graça.
- **Itens empilháveis:** até 200 por pilha.
- **Armazém:**
  - **45 espaços** na cidade, **com senha**;
  - compartilhado entre os personagens da conta;
  - expande pra 90 com item.
- **Comércio entre jogadores:**
  - **Troca direta:** janela dupla com confirmação.
  - **Barraca pessoal:** o jogador abre uma barraca na cidade com preços e pode ficar ausente
    vendendo. A cidade vira um mercado vivo, estilo oldschool.
  - **Sem casa de leilões global:** quem quer comprar procura nas barracas, e o preço é decidido
    pelos jogadores.

> 🟡 **Decidir:**
> - Inventário em grade com tamanhos (recomendado) ou espaços iguais?
> - Só barracas (recomendado) ou também casa de leilões?

---

## 14. Consumíveis

- **Poções de HP (vermelha) e MP (azul)** em 3 tamanhos. Usadas o tempo todo, são a base da
  economia de ouro.
- **Poções de atributo:** velocidade de ataque, velocidade de movimento, ataque, defesa e crítico,
  com 10 a 30 minutos de duração.
- **Elixires raros** (ver [Buffs](#6-buffs)).
- **Pergaminhos:**
  - de retorno à cidade;
  - de localização (volta pra um ponto marcado);
  - Bênção, Encantamento e Renovação (vistos acima).
- **Comida** feita pela pesca e coleta, com buffs leves e longos.

---

## 15. Life skills e produção

Estilo oldschool: **a produção passa por NPCs e materiais**, não por um sistema de crafting livre.

| Life skill | Como funciona | Produz |
|---|---|---|
| **Pesca** | Isca + vara, num rio ou lago; um minigame simples de "fisgar". O nível da pesca sobe com o uso | Peixes (comida); peixes raros que, ao abrir, têm itens (anéis, pedras, ouro) |
| **Mineração** | Picareta nos veios das cavernas e montanhas | Minério, usado no refino e pra fazer joias no Joalheiro |
| **Coleta de ervas** | Nos campos e florestas | Ervas, levadas ao Alquimista pra virar poções e elixires |
| **Esfolar** | Em monstros-fera | Couro, pra armaduras de couro no Artesão |

- **NPCs produtores:** Ferreiro (refino), Alquimista (poções, refino de pedras), Joalheiro
  (colares, brincos e braceletes a partir de minério) e Artesão (armaduras e bolsas de couro).
  Cada receita pede **materiais + ouro** e tem chance de falha.
- **Biólogo:** um NPC que pede itens específicos de monstros (pena de harpia, dente de lobo
  ancião) em grande quantidade.
  - **Cada entrega pode ser rejeitada** (50% de chance).
  - Ao completar, o bônus é **permanente** (+velocidade de movimento, +ataque, +defesa).
  - É um grind clássico.

> 🟡 **Decidir:** produção pelos NPCs (oldschool, recomendado) ou profissões de crafting do jogador?

---

## 16. Mundo, mapas e Pedras Corrompidas

**Mapas grandes e abertos** por faixa de nível, com **canais** (o mesmo mapa em 4 a 6 cópias pra
dividir os jogadores).

| Mapa | Nível | Monstros / destaque |
|---|---|---|
| Cidade do reino | — | Área segura: NPCs, ferreiro, armazém, barracas |
| Campos do reino | 1–15 | Lobos, javalis, ursos; primeiras Pedras Corrompidas |
| Vale do Meio (compartilhado) | 15–30 | Bandidos, ogros; **PvP entre reinos** |
| Floresta Sombria | 25–40 | Aranhas, ents; chefe: Rainha Aranha |
| Deserto Escaldante | 35–50 | Escorpiões, múmias; chefe: Faraó Esquecido |
| Montanhas Geladas | 45–60 | Yetis, lobos de gelo; Templo Gelado (masmorra) |
| Torre dos Demônios (masmorra em andares) | 40–75 | 9 andares, chefe por andar, entrada com item |
| Terra do Fogo | 60–80 | Golens de lava; chefe: Senhor do Magma |
| Cemitério Antigo | 70–90 | Mortos-vivos; Pedras da Alma |
| Fortaleza do Dragão | 85–99 | Masmorra de fim de jogo; chefe: Dragão Ancião |

**Pedras Corrompidas** (a mecânica central de grind):
- pedras grandes que **surgem aleatoriamente** nos mapas, conforme o nível do mapa;
- quando você as ataca, **chamam ondas de monstros** pra defendê-las;
- ao quebrar, dão um **drop farto**: Livros de Técnica, pedras de encaixe, materiais de refino,
  ouro e itens;
- são a principal fonte de progresso, e o grupo as disputa.

**Masmorras:**
- entrada com **item de passe** (que cai no mapa);
- **tempo de espera** entre entradas (ex.: 1 vez a cada 2 horas);
- tempo limite pra terminar.

**Chefes de mundo:** respawn longo e aleatório, sem aviso.

> 🟡 **Decidir:** nome do mundo, lore e nomes dos mapas (os desta tabela são provisórios).

---

## 17. Missões

Poucas e funcionais. **Elas não são o principal caminho de XP.**

- **Missões de nível:** a cada 5 níveis, uma carta com "mate X monstros", que dá ouro, alguns itens
  e um pouco de XP.
- **Missões de skill:** liberar a doutrina (nível 5), a montaria (nível 25) e a skill Perfeita.
- **Biólogo:** ver [seção 15](#15-life-skills-e-produção).
- **Missões diárias de caça:** "derrote 50 monstros no Deserto", com recompensa em pergaminhos e
  poções.
- **Pergaminhos de missão aleatórios:** caem de monstros e pedem coisas variadas, com recompensas
  surpresa.

---

## 18. Montaria

- **Licença no nível 25** (missão).
- **Cavalo com níveis próprios:**
  - **Iniciante:** só anda rápido;
  - **Armado:** luta montado, com 1 skill de investida;
  - **Militar:** 3 skills montadas e mais defesa.
- O cavalo **sobe com medalhas** (missões e drop) e precisa ser **alimentado** (consumível), senão
  fica fraco.
- Pode morrer em combate. Revive com item.

> 🟡 **Decidir:** montaria com níveis e combate montado (recomendado) ou só pra andar rápido?

---

## 19. Grupo e guilda

**Grupo:**
- até **8 jogadores**;
- **XP dividida com bônus**: quanto mais membros, mais XP total;
- o **líder** pode ativar 1 "postura de grupo" (+ataque, +defesa ou +XP) que sobe com o nível dele.

**Guilda:**
- Criar exige nível 40 e muito ouro.
- **Cargos** com permissões.
- **Nível da guilda:** sobe com XP doada pelos membros (o membro abre mão de XP própria, um
  sacrifício oldschool) e libera **skills de guilda**:
  - buffs pros membros durante a guerra (+ataque, +defesa, cura em área);
  - mais vagas.
- **Terra da guilda:** um terreno comprado num mapa especial onde a guilda constrói sede, ferreiro
  próprio (com chance de refino um pouco maior) e altar de bônus.
- **Guerra de guildas:** ver [PvP](#20-pvp-alinhamento-e-guerra).
- **Ranking de guildas** por pontos de guerra.

---

## 20. PvP, alinhamento e guerra

**PvP aberto com alinhamento** (karma):
- Fora da cidade, você pode **ligar o modo PK** e atacar qualquer um.
- **Alinhamento:** um número sob o nome, com cor.
  - Matar monstros sobe o alinhamento devagar.
  - **Matar jogador inocente** derruba bastante. Matar quem já é negativo não pune.
- **Alinhamento muito negativo** (o jogador vira "assassino", nome em vermelho):
  - **ao morrer, pode derrubar itens do inventário e até equipamento**;
  - os guardas da cidade atacam;
  - o jogador perde descontos nas lojas.
- Quem é **positivo** não perde itens ao morrer em PvP.
- **Modos:** paz, guilda (ataca só inimigos de guerra), reino (ataca só outros reinos) e livre.

**Guerra de reinos:**
- Em mapa de outro reino, você é alvo livre.
- **Evento semanal de guerra**: os 3 reinos disputam um mapa, e o reino vencedor ganha a **Bênção
  do Reino** (+XP e +drop por uma semana).

**Guerra de guildas:**
- Declarada pelo líder, em vários tipos:
  - **campo aberto:** os membros se atacam em qualquer mapa;
  - **arena:** batalha agendada num mapa fechado;
  - **bandeira:** capturar e defender.
- Com placar e ranking.

**Duelo e torneio:** duelo consentido em qualquer lugar e torneio mensal com prêmio.

> 🟡 **Decidir:**
> - PvP aberto com alinhamento e perda de itens pra assassinos (oldschool, recomendado)?
> - Ou PvP só em áreas e arenas?

---

## 21. Morte e penalidades

- **Perde XP ao morrer**: de 2% a 5% do nível atual, crescendo com o nível. Não cai de nível.
- **Renascer:**
  - **na cidade**, sem custo extra;
  - **no local**, com 50% de HP e 10 s de fraqueza (−dano).
- O Paladino/Guardião pode reviver aliados, com perda menor.
- **Morrer pra jogador** não tira XP, a não ser que você seja assassino (alinhamento negativo).
- **Assassinos** podem derrubar itens (ver [seção 20](#20-pvp-alinhamento-e-guerra)).

---

## 22. Economia

- **Moeda:** ouro.
- **Fontes de ouro:** chão (monstros), venda pro NPC e missões.
- **Sumidouros:**
  - **refino** (o maior);
  - poções;
  - consertos/serviços dos NPCs;
  - taxa ao abrir barraca;
  - criação de guilda, terra da guilda;
  - teleporte por NPC entre mapas.
- **Itens de valor real** (livros, pedras, pergaminhos de bênção, itens +9) viram a "moeda forte"
  entre jogadores.
- **Limites de ouro** por personagem (ex.: 2 bilhões) pra evitar exploração.

---

## 23. Monetização

> 🟡 **Decidir:**
> - Projeto pessoal, sem monetização?
> - Ou loja de itens? Nesse caso, **recomendo cosméticos e conveniência** (visuais, mais espaço de
>   armazém, montarias visuais) e **nunca vender** pergaminho de bênção, livro de skill ou bônus.
>   Vender esses itens foi o que estragou muitos MMOs oldschool (pay-to-win).

---

## 24. Plataforma e técnica

- **Navegador, foco no PC** (teclado + mouse, com atalhos 1–4 e F1–F4). Celular fica pra depois.
- **Arquitetura:**
  - a **lógica do jogo** (regras, dano, IA, drop, itens, refino) fica separada do **desenho na
    tela** desde já, pra poder ir pro servidor sem reescrever;
  - no online, **o servidor manda em tudo**: chance de refino, drop e dano são decididos lá,
    nunca no cliente;
  - servidor em **Node.js + WebSocket**, banco **PostgreSQL**;
  - cada mapa/canal é um processo.
- **Repositório próprio** quando o online começar.
- **Hospedagem paga** pro servidor.

> 🟡 **Decidir:** PC primeiro (recomendado) ou celular também desde o início?

---

## 25. Primeira versão jogável

A **v0.1 (single-player)** existe pra provar o ciclo oldschool antes de crescer:

- [ ] Cidade do reino + Campos do reino (1–15) + Vale do Meio (15–30)
- [ ] 6 tipos de monstro em bandos, 1 chefe, **Pedras Corrompidas**
- [ ] XP com curva dura, nível até 30, 3 pontos de atributo por nível
- [ ] Doutrinas no nível 5 com **todas as 6 skills de doutrina** + buffs, evolução Normal → Mestre (livros)
- [ ] Drop no chão com ouro, poções, equipamento, livros e pedras
- [ ] Inventário em grade (45), armazém, NPC loja e **Ferreiro com refino +0 a +9**
- [ ] Bônus (Pedra de Adição, Pergaminho de Encantamento)
- [ ] Perda de XP ao morrer
- [ ] Missões de nível a cada 5 níveis
- [ ] Save no navegador

**v0.2 online:** os mesmos mapas com vários jogadores, chat, grupo, troca, barraca e PvP com
alinhamento.

Depois: guildas, reinos, montaria, life skills e mapas acima do nível 30.

---

## 26. Lista de decisões em aberto

| # | Tema | Pergunta | Recomendação |
|---|---|---|---|
| 1 | Reinos | 3 reinos ou mundo único? | 3 reinos |
| 2 | Classes | 5 classes × 2 doutrinas bastam? Gênero? Raças? | Sim; gênero sim; só humanos |
| 3 | Skills | Livro com 1 leitura/dia? Pedra da Alma custa alinhamento? | Sim / sim |
| 4 | Nível | 99 ou 120? A curva está boa? | 99; curva como na tabela |
| 5 | Refino | Falha destrói o item? | Sim, com Pergaminho de Bênção como proteção |
| 6 | Drop | Dono por 10 s e depois livre? | Sim |
| 7 | Inventário | Grade com tamanhos? | Sim |
| 8 | Comércio | Só barracas ou também leilão? | Só barracas + troca direta |
| 9 | Produção | NPCs ou crafting do jogador? | NPCs |
| 10 | Montaria | Com níveis e combate montado? | Sim |
| 11 | PvP | Aberto com alinhamento e perda de itens pra assassinos? | Sim |
| 12 | Mundo | Nome do mundo, lore, nomes dos mapas | (você define) |
| 13 | Monetização | Sem, ou só cosmético? | Só cosmético, se houver |
| 14 | Plataforma | PC primeiro? | Sim |
| 15 | Armas | 2 tipos por classe? Arma livre ou presa à doutrina? Duplas da tabela? | Sim; livre com Maestria; duplas como na tabela |
| 16 | Atributos | Equipamento dá primário? Limites dos secundários? | Não, só secundário; limites como na tabela |
