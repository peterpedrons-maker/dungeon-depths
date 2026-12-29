# O Discord de «Sentença»: o passo a passo e os textos prontos (29/12)

Os textos para colar estão nos blocos. Nada aqui conta segredo do jogo. O endereço secreto do canal de bugs (passo 6) **nunca** entra em arquivo do projeto nem em conversa.

## 1. Criar o servidor (no computador é mais fácil)
1. No Discord, o **+** no fim da coluna da esquerda → **Criar o meu** → **Para um clube ou comunidade**.
2. Nome: `SENTENÇA`. Imagem: `loja/arte/icone_512.png`.
3. Na sua conta: **Configurações → Minha conta → Ativar autenticação de dois fatores**. É a sua conta que manda no servidor; não pule isto.
4. **Configurações do servidor → Ativar Comunidade**. Ele pede o canal de regras e o de avisos do Discord: use `regras-rules` e `equipe`. Isto libera o canal de anúncios e os fóruns.

## 2. Os canais
Poucos canais no começo: servidor com vinte salas vazias parece abandonado. Dá para abrir mais quando houver gente.

| Categoria | Canal | Tipo | Quem escreve |
|---|---|---|---|
| **INFORMAÇÕES** | `regras-rules` | Texto | Só você |
| | `novidades-news` | Anúncios | Só você |
| **CONVERSA** | `geral-br` | Texto | Todos |
| | `general-en` | Texto | Todos |
| | `fotos-e-videos` | Texto | Todos |
| **O JOGO** | `ajuda-help` | Fórum | Todos (um tópico por sala) |
| | `teorias-spoilers` | Texto | Todos |
| | `ideias-feedback` | Fórum | Todos |
| **VOZ** | `Conversa` | Voz | Todos |
| | `Jogando ao vivo` | Voz | Todos |
| **EQUIPE** (privada) | `equipe` | Texto | Só você |
| | `bugs` | Texto | Só o jogo |

- **Só você escreve:** no canal → Editar canal → Permissões → `@everyone` → «Enviar mensagens» no ✗.
- **Categoria privada:** ao criar a categoria EQUIPE, ligue **Categoria privada** e não adicione ninguém. Os canais de dentro herdam isso.
- Quando o playtest abrir, criar o canal `playtest` (texto), só para quem tem o cargo Playtest.

## 3. Os cargos (Configurações do servidor → Cargos)
| Cargo | Para quem | Poder |
|---|---|---|
| `Cinco Riscos` | Você | Administrador |
| `Moderação` | Alguém de confiança, no futuro | Apagar mensagens, silenciar, expulsar |
| `Playtest` | Quem testa | Só ver o canal `playtest` |
| `Criador de conteúdo` | Streamers e youtubers | Nenhum; é um destaque |

No `@everyone`, tire **«Mencionar @everyone, @here e todos os cargos»**.

## 4. A proteção (Configurações do servidor → Configurações de segurança / AutoMod)
- Nível de verificação: **Médio** (a conta precisa ter mais de 5 minutos e e-mail confirmado).
- Filtro de conteúdo impróprio: para **todos os membros**.
- AutoMod: ligar **conteúdo de spam**, **spam de menções** e **palavras ofensivas**.

## 5. Os textos

**`regras-rules`** (cole como uma mensagem só, com a imagem `loja/arte/topo.png`)
```text
**SENTENÇA · Regras**
1. Trate as pessoas com respeito. Ofensa e preconceito dão expulsão.
2. Não estrague o jogo dos outros. O significado de um símbolo, a solução de uma sala e os finais só entram em #teorias-spoilers ou escondidos assim: ||texto escondido||
3. Em #ajuda-help, diga a sala no título. Quem responde dá uma pista antes de dar a solução.
4. Nada de propaganda, spam ou conteúdo adulto.
5. Achou um bug? Conte em #ideias-feedback o que você fez, o que aconteceu e em que sala.
6. Ninguém da equipe pede sua senha nem manda chave do jogo por mensagem privada sem você ter pedido.

**SENTENÇA · Rules**
1. Treat people with respect. Insults and prejudice get you removed.
2. Don't spoil the game for others. What a symbol means, how a room is solved and the endings belong in #teorias-spoilers, or hidden like this: ||hidden text||
3. In #ajuda-help, put the room in the title. If you answer, give a hint before you give the solution.
4. No advertising, spam or adult content.
5. Found a bug? Tell us in #ideias-feedback what you did, what happened and in which room.
6. Nobody on the team will ask for your password, or send you a game key by direct message unless you asked for one.
```

**`novidades-news`** (a primeira mensagem; troque o link quando a página existir)
```text
Sua sentença está escrita numa língua que você não sabe ler.

**SENTENÇA** é um jogo de puzzle em primeira pessoa. Aqui saem as novidades, os testes e a data de lançamento.
Se quiser ajudar agora, coloque o jogo na lista de desejos: LINK_DA_STEAM

Your sentence is written in a language you can't read.

**SENTENÇA** is a first-person puzzle game. News, playtests and the release date will be posted here.
If you want to help right now, add the game to your wishlist: LINK_DA_STEAM
```

**`ajuda-help`** (as orientações do fórum)
```text
Título: a sala em que você está. No texto: o que você já entendeu e o que tentou. Esconda os significados com ||assim||.
Title: the room you're in. In the post: what you've worked out and what you've tried. Hide meanings ||like this||.
```

**`playtest`** (quando abrir)
```text
Obrigado por testar. Se algo der errado, use **Pausa → Relatar um problema** dentro do jogo: a sala e a foto da tela vão junto, e ninguém mais vê.
Aqui, conte o que o jogo não consegue contar sozinho: onde você ficou preso, onde se perdeu, onde quis parar.

Thank you for testing. If something breaks, use **Pause → Report a problem** in the game: the room and a screenshot go with it, and nobody else sees them.
Here, tell us what the game can't tell us by itself: where you got stuck, where you got lost, where you wanted to stop.
```

## 6. O canal que recebe os bugs do jogo
1. Canal `bugs` → **Editar canal → Integrações → Webhooks → Novo webhook**.
2. Nome: `Relatos do jogo`. Canal: `bugs`.
3. **Copiar URL do webhook** e guardar só com você. Quem tem esse endereço escreve no canal. Se vazar, apague o webhook e crie outro.

## 7. O convite
Convidar pessoas → **Editar link de convite** → expirar: **Nunca**; usos: **Sem limite**. Esse link vai na página da Steam, no menu do jogo e nas redes.

## 8. Quando abrir
Crie agora, para receber os bugs. Convide o público só no dia em que a página da Steam for ao ar: gente nova precisa ter para onde ir (a lista de desejos).
E use pouco e sempre: uma novidade por semana ou a cada duas semanas vale mais que dez num dia e um mês de silêncio.
