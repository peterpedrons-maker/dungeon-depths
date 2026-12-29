# Pôr «Sentença» na Steam: o que é preciso e o plano (28/12/2026)

Pedido do Pedro (28/12): «investigar o que é preciso para colocar o jogo na Steam … pra gente já ter o plano concreto». Lido na documentação
oficial da Valve em 28/12/2026 (os links estão no fim). As regras mudam: conferir no painel antes de enviar.

## 1. As regras de tempo e dinheiro

| O quê | Quanto |
|---|---|
| Taxa por jogo (Steam Direct) | US$ 100 (mais imposto, se houver). Não é devolvida; volta depois de US$ 1.000 de venda |
| Cadastro: contrato, banco, imposto, identidade | 15 a 30 dias |
| Da taxa paga até poder lançar | 21 dias no mínimo |
| Página «Em breve» no ar antes de lançar | 2 semanas no mínimo (a Valve não vê desvantagem em meses) |
| Revisão da página | 3 a 5 dias úteis; enviar 7 dias úteis antes |
| Revisão do jogo | 1 a 5 dias, e só depois de a página ter sido enviada |
| Imposto dos EUA | 0 a 30%, só sobre o que for vendido nos EUA (sai na entrevista de imposto; confirmar com um contador) |

**O nome não muda depois da revisão.** O campo do nome em inglês é obrigatório, e pode ser «Sentença».

## 2. A página: o que ela pede e o que já existe

| Item | Exigência | Estado |
|---|---|---|
| Capsule do topo (header) | 920 × 430 | **pronto** (28/12, rascunho para o Pedro ver; `loja/arte/topo.png`) |
| Capsule pequena | 462 × 174 (o nome tem de ser lido a 120 × 45) | **pronto** (28/12, rascunho para o Pedro ver; `loja/arte/pequena.png`) |
| Capsule principal | 1232 × 706 | **pronto** (28/12, rascunho para o Pedro ver; `loja/arte/principal.png`) |
| Capsule vertical | 748 × 896 | **pronto** (28/12, rascunho para o Pedro ver; `loja/arte/vertical.png`) |
| Biblioteca: capa | 600 × 900 | **pronto** (28/12, rascunho para o Pedro ver; `loja/arte/biblioteca.png`) |
| Biblioteca: cabeçalho | 920 × 430 | a mesma do topo |
| Biblioteca: fundo (hero) | 3840 × 1240, **sem nenhuma palavra**; o importante no centro, 860 × 380 | **pronto** (28/12, rascunho para o Pedro ver; `loja/arte/fundo_biblioteca.png`) |
| Biblioteca: logo | PNG transparente, 1280 de largura e/ou 720 de altura | pronto: `loja/logo/sentenca_1315.png` |
| Ícone de atalho | 256 ou 512, PNG | pronto: `loja/arte/icone_512.png` |
| Ícone do aplicativo | 184 × 184, JPG | pronto: `loja/arte/icone_184.jpg` |
| Fundo da página | 1438 × 810 (opcional) | **pronto** (28/12, rascunho para o Pedro ver; `loja/arte/fundo_pagina.png`) |
| Capturas | no mínimo 5, 1920 × 1080, só o jogo de verdade; 5 marcadas como jogo e 4 «para todas as idades» | **prontas** (28/12): 12 em `loja/capturas/`, na ordem da página; as duas com texto do jogador (`01`, `04`) têm uma versão por idioma. Refazer: `tools/loja/capturas.mjs` |
| Trailer | no mínimo 1 **de jogo**; até 1920 × 1080, 30 ou 60 qps, 5.000 kbps ou mais, H.264 + AAC; o vídeo base é o inglês | **pronto em pt, en e es** (28/12, 1:21, 1080p60, 12.000 kbps; `TRAILER_STEAM.md`; os arquivos foram para o Pedro guardar) |
| Descrição curta | umas duas frases, sem data nem formatação | escrita nos três idiomas (`loja/pagina.md`, com a longa e as etiquetas); falta o Pedro ler |
| «Sobre este jogo» | texto com títulos, imagens, GIFs ou **vídeos curtos** (MP4 ou WEBM, até 12 s, 1170 px de largura, BT.709; cada um < 5 MB, tudo < 15 MB) | **pronto** nos três idiomas (`loja/pagina.md`), com cinco vídeos em `loja/videos/` (cenas que não estão no trailer; a versão em GIF fica de reserva em `loja/videos/gif/`); falta o Pedro ler |
| Etiquetas, gênero, idiomas | espanhol da Espanha e da América Latina são separados; português do Brasil | etiquetas propostas em `loja/pagina.md`, seção 4; conferir os nomes no painel |
| Requisitos mínimos | obrigatórios **para enviar a página** | falta medir em computadores de verdade: o teste foi corrigido em 29/12 (o 1º resultado do Pedro veio sem medidas) e a régua é **60 quadros por segundo** (`?bench=1`, `DESIGN.md` §338) |
| Suporte a controle | um questionário | o jogo já tem o suporte completo |
| Contato de suporte | e-mail ou site, público | falta (um e-mail só do jogo) |
| Desenvolvedora e editora | nome | «Cinco Riscos» |
| Questionário de conteúdo | classificação, conteúdo adulto e **uso de IA** | rascunho das respostas em `loja/questionario.md`; quem responde é o Pedro |
| Data prevista | pode aparecer só como o ano ou «em breve» | Pedro |

**A arte das capas:** é o próprio jogo (o dado, a pedra e a escrita são as peças dele), numa cena só, com um enquadramento por tamanho, desenhada nos pixels da arte e nunca encolhida.
**As cores são as do jogo** (Pedro, 28/12, sobre a 1ª versão: «tem umas cores bem diferentes do jogo»): pedra marrom com luz de tocha, escrita cor de osso, o dado quase preto com a
beirada laranja, como na mão com a face do Fogo. Nada de roxo nem de dado azul; o que chama atenção é o contraste, não a cor. Na parede, atrás do dado, está a primeira fala dele na abertura. Refazer: `node tools/loja/capa.mjs <pasta>` (servidor 5321) e `python3 tools/loja/capa.py <pasta> loja/arte`; os
enquadramentos em `tools/loja/capas.mjs`.

**O pacote para o Pedro guardar (28/12):** `python3 tools/loja/pacote.py <arquivo.zip>` junta capas, biblioteca, imagens, vídeos do texto, textos, conquistas e as imagens do Discord num zip só, com pastas na ordem do painel. **O guia (29/12):** dentro do zip, `COMECE_AQUI.html` (feito por `tools/loja/guia.py`) é o passo a passo do cadastro, da página e do Discord, com cada arquivo ao lado do campo onde entra, caixas para marcar e botões que copiam os textos. O que a documentação da Steam não diz está marcado ali como não confirmado. Mudou alguma coisa em `loja/`: refazer e mandar de novo.

**Regras das imagens:** só a arte, o nome do jogo e o subtítulo. Nada de «adicione à lista de desejos», nota, prêmio ou preço nas capas. Na
descrição, nenhum link nem botão que imite a Steam (os links têm campo próprio).

**Pistas da Valve para o trailer:** o primeiro da página é o de jogo; menos de 10 segundos para causar impressão; entender sem som; a interface
do jogo à vista ajuda.

## 3. O jogo instalável

1. **(FEITO, 29/12)** **Versão de Windows com Electron** (e Linux/Steam Deck, se rodar bem): abre em tela cheia, sai pelo menu, funciona sem internet (a Steam não
   aceita baixar de fora o que o jogo precisa) e sem o cache do navegador.
2. **(FEITO o arquivo; a nuvem liga-se na conta da Steam)** **O save em arquivo**, com o **Steam Cloud** (a revisão confere em dois computadores).
3. **As 39 conquistas**: o jogo já as chama (`window.steamConquista`) e a janela já as passa à Steam (**FEITO**; só se prova com o número do jogo). Cada uma com nome, descrição e ícone: prontos (`loja/conquistas/`).
4. **O teclado na tela** para as anotações no controle: o jogo já tem um; no Deck, nenhuma letra menor que 9 pixels a 1280 × 800.
5. **O que o jogo manda pela internet: nada** (feito na v452, 28/12; `DESIGN.md` §330; `tools/verify_semrede.mjs`).
6. **A bateria de testes** do `ROTEIRO.md` (**FEITA em 29/12**, menos o Windows de verdade e uma placa de vídeo de verdade: `DESIGN.md` §336), a instalação num computador limpo e 5 minutos jogados pela própria Steam (exigência).
   **A demo instalável (FEITA, 29/12):** abre, joga, salva, reabre e termina com o botão da lista de desejos; espera o número do jogo e o dela.
7. **O beta fechado**: o Steam Playtest serve para isso e não atrapalha o Next Fest.
   **As três versões (pergunta do Pedro, 29/12):** o **jogo completo** (o `.exe` mandado a ele: só para ele e para a venda), a **demo** (`monta.mjs --demo`: só o capítulo 1, pública, passa pela
   revisão da Valve, número próprio na Steam) e o **playtest** (número próprio, de graça, ele escolhe quantos entram e fecha quando quiser; não mexe na lista de desejos nem recebe avaliação do jogo).
   **Pedido dele:** no playtest, o jogador relata um problema de dentro do jogo, com as palavras dele, e o Pedro recebe. Só nessa versão há rede, só para isso, e só quando o jogador manda;
   a demo e o jogo vendido continuam sem conexão nenhuma. Base: o sistema de relatórios tirado na v452 (commit 500961b).
   **Por onde chega: Discord** (escolha do Pedro, 29/12; nada de Supabase): um webhook no canal privado `bugs`. O endereço dele é segredo: entra só na montagem do playtest, por variável do ambiente,
   nunca no repositório nem na conversa. O passo a passo do servidor e os textos: `loja/discord.md`.
   **Os prazos (lidos na documentação da Steam em 29/12):** as **duas semanas** de «em breve» valem para a **venda do jogo**; para o playtest e a demo a documentação não dá espera nenhuma, só a
   revisão (a do playtest é simplificada; a da demo, completa). O playtest roda por chaves até sem a página pública; a demo antes do jogo pede a página «em breve» no ar. A revisão da página leva de
   3 a 5 dias úteis (mandar com 7 de folga). **No 1º jogo da conta, chaves só 3 semanas depois de criar o número do jogo.**
   **As chaves:** de graça. Antes da venda, só as «Release State Override» (no geral até 2.500 no total; **nunca** se vendem); as normais só abrem no lançamento (até 5.000 de saída). Sorteio com 100 chaves ou mais pede
   uma oferta igual para quem usa a Steam. **Curator Connect:** cópias direto para curadores, sem chave (até 100 curadores, 5 cópias cada), com a página «em breve» no ar.
   **Quanto do jogo vai (29/12, pergunta do Pedro):** só até o **capítulo 2** (43 das 112 salas; com o 3 seriam 61, mais de metade); o resto não está no arquivo (`DESIGN.md` §337). A Steam não diz quanto um playtest deve ter; há jogos que dão só o começo.
   **Pronto (29/12):** o playtest monta com `monta.mjs --playtest` e já tem «Relatar um problema» na pausa e na tela inicial (`DESIGN.md` §335). Faltam o número dele na Steam e o webhook do Pedro.
   **As conquistas** entram de uma vez, na aba «Bulk Import/Export»: `node tools/conquistas_steam.mjs <pasta>` faz as duas planilhas e os 78 ícones; arrastar tudo junto, conferir e «Save imported data».
8. **Como distribuir para teste (pergunta do Pedro, 28/12):** o **link** para os conhecidos (sempre na última versão, nada a instalar); para desconhecidos, só a **demo** (capítulo 1),
   no link e, quando a versão instalável existir, no itch.io ou no Steam Playtest, que se atualizam sozinhos. O jogo completo não sai solto antes da venda: um arquivo baixado copia-se para
   sempre. Empacotar de novo a cada mudança é um comando só; a Steam manda aos jogadores apenas o que mudou.
8b. **O nome: SENTENÇA em todos os idiomas (DECIDIDO pelo Pedro, 29/12).** «Sentence» some na busca (na Steam já há «Final Sentence», «Muffles' Life Sentence», «Sentience»; nenhum «Sentença» na
   busca feita); a palavra é parecida o bastante para quem lê inglês; e o jogo é sobre ler uma língua que não se conhece. O duplo sentido (frase e condenação) já está na 1ª linha do texto curto em inglês.
   A Steam aceita um nome por idioma, e o nome pode mudar até a página passar na revisão. Trocar pediria: o logo (C e E), as capas, o cartão final do trailer, o título do menu e dos créditos.
9. **O pacote montado (FEITO, 29/12; `DESIGN.md` §334; como montar: `instalavel/LEIA.md`).** `node instalavel/monta.mjs` monta o jogo, fecha tudo num arquivo só e embaralhado (`jogo.dat`), põe a janela
   do Electron em volta (Windows e Linux) e chama o fiscal, `tools/verify_instalavel.mjs`, que falha se achar solução, nota de trabalho, chave de teste, endereço do site, serviço de fora, documento
   ou nome de arquivo do jogo à vista. Nada disto torna impossível: quem desmonta o programa com tempo sempre descobre alguma coisa. O objetivo é ninguém achar abrindo a pasta.
   **Falta, na conta da Steam:** o número do jogo (`steamAppId` em `instalavel/package.json`), criar lá as 39 conquistas com os mesmos nomes S01–S39 e ligar o Steam Cloud (a pasta e o arquivo estão
   no `instalavel/LEIA.md`). **Falta, num computador de verdade:** abrir a versão de Windows (aqui só há Linux) e medir os quadros por segundo.
10. **Com ela pronta, o repositório fica privado** (decidido com o Pedro, 28/12), antes de a página da loja ir ao ar.

## 4. O uso de IA: tem de ser declarado

A Steam pergunta, e a resposta **aparece na página**. Conta tudo o que o jogador vê, ouve ou lê e foi «criado **com a ajuda** de ferramentas de IA»
durante a produção; a Valve cita arte, som, narrativa e tradução. As ferramentas de programação em si não são o foco. A resposta é «sim, conteúdo
pré-gerado»; «gerado ao vivo» é não.

**O que o Pedro disse (28/12):** a arte e a música, sim, foram geradas por código com IA; o texto foi **em conjunto** (a história e o rumo são dele, a IA
escreveu e ele aprovou); os glifos são ideia dele desde o começo, ajustados juntos e aprovados um por um. **Como fica:** o texto entra como feito em
conjunto (a regra é «com a ajuda de», então não dá para omitir), e a autoria do Pedro vem na primeira frase. Os glifos não precisam de item
próprio, mas nada pode dizer que foram feitos sem IA. Não é preciso separar coisa por coisa.

**O texto (APROVADO pelo Pedro, 28/12):**

- **pt:** «A ideia do jogo, a história, a língua inventada e a direção criativa são do autor. A arte e a música foram feitas por código, gerado com IA. Os
  textos foram escritos em conjunto com IA, a partir da história e da direção do autor, que revisou e aprovou tudo; as traduções foram feitas com IA. Os
  efeitos sonoros e os instrumentos são gravações reais. O jogo não usa IA enquanto roda: tudo já vem pronto, igual para todos.»
- **en:** «The concept, story, invented language and creative direction are the author's own. The art and music were made in code generated with AI. The
  writing was done together with AI, from the author's story and direction, and the author reviewed and approved all of it; the translations were made with AI. Sound effects
  and instruments are real recordings. The game does not use AI while it runs: everything is ready-made and the same for every player.»

## 5. A demo e o Next Fest

- **O Next Fest de fevereiro de 2027 foi cancelado.** O próximo é de **14 a 21 de junho de 2027**. Cada jogo participa de um só, e só antes de lançar.
  Inscrição até **25 de abril** (23h59 no horário do Pacífico); a demo e a página para revisão até 10 de maio; o próximo é em outubro, sem data. O jogo só pode sair **depois** do festival.
- **Quando lançar (o Pedro perguntou em 29/12 se não é melhor uma época vazia):** não há época vazia (cerca de 1.000 jogos por mês na Steam). O festival não é o lançamento: é uma vitrine de graça para juntar lista de desejos.
  A página vai ao ar o quanto antes, e os meses até lá servem para isso. O lançamento é depois, longe das grandes promoções (a de verão: 24 de junho a 8 de julho). **A data é do Pedro.**
- Exige a página no ar e uma demo pública. A demo vai para revisão até **24/05** (ou **10/05**, para a imprensa jogar antes).
- A demo já existe (o capítulo 1): falta a versão instalável dela.

## 6. O plano, em ordem

**Etapa A · A página pronta para enviar**
- Agente: 1) o trailer; 2) a arte principal e todas as capas; 3) 8 a 10 capturas sem spoiler; 4) os textos da página nos três idiomas, com o
  `narrador`; 5) as etiquetas e o rascunho do questionário; 6) **os requisitos mínimos e recomendados**, escritos a partir dos resultados do teste. Tudo em `loja/`, com o nome e o tamanho que a Steam pede.
- **Requisitos, como medir:** o Pedro e os conhecidos abrem `?bench=1` (uns 5 minutos) e colam o resultado na conversa. O **mínimo** é o computador mais fraco em que algum nível fica
  «bom» ou «jogável» na pior sala; o **recomendado**, o mais fraco em que o nível Alta fica «fluido». Precisa de pelo menos um notebook com vídeo integrado e um PC com placa. A máquina
  do agente não tem placa de vídeo: os quadros por segundo de lá não valem. Confirmar depois na versão instalável (etapa C).
- Pedro: 1) **entra como pessoa física** (decidido em 28/12: no campo da empresa vai o nome legal dele, com a forma «Sole Proprietorship»; a conta do banco no mesmo nome;
  «Cinco Riscos» só nos campos de desenvolvedora e editora da página); 2) o cadastro e a taxa; 3) o e-mail de
  suporte. **O cadastro é o que mais demora: pode começar já.**

**Etapa B · A página no ar («Em breve»)**
- O Pedro envia (as contas são dele); o agente deixa o passo a passo e corrige o que a revisão pedir. No mesmo dia: o Discord. (Um site próprio, num endereço «.com», é opcional: a Steam não exige e o domínio custa dinheiro; a página da loja faz esse papel. Só se o Pedro quiser.)

**Etapa C · O jogo instalável**: a seção 3 inteira, os requisitos confirmados nela e o beta fechado.

**Etapa D · A demo na Steam e o Next Fest de junho**

**Etapa E · O lançamento**
- Depois de 21/06. A promoção de verão vai de 24/06 a 08/07: a sugestão é lançar **a partir da segunda metade de julho de 2027**.
- **Antes de vender:** o jogo completo hoje está aberto e de graça no github.io, e o repositório é público. Fechar os dois (o plano de proteção está
  no `ROTEIRO.md`; precisa da palavra do Pedro).

## 7. O que só o Pedro decide

1. O preço. 2. Participar do Next Fest de junho. 3. Quando fechar o jogo aberto e o repositório.

## Fontes (Steamworks)

[Steam Direct](https://partner.steamgames.com/steamdirect) · [taxa](https://partner.steamgames.com/doc/gettingstarted/appfee) ·
[cadastro](https://partner.steamgames.com/doc/gettingstarted/onboarding) · [imagens da loja](https://partner.steamgames.com/doc/store/assets/standard) ·
[imagens da biblioteca](https://partner.steamgames.com/doc/store/assets/libraryassets) · [ícones](https://partner.steamgames.com/doc/store/assets/community) ·
[regras das imagens](https://partner.steamgames.com/doc/store/assets/rules) · [trailers](https://partner.steamgames.com/doc/store/trailer) ·
[descrição](https://partner.steamgames.com/doc/store/page/description) · [questionário](https://partner.steamgames.com/doc/gettingstarted/contentsurvey) ·
[revisão](https://partner.steamgames.com/doc/store/review_process) · [Em breve](https://partner.steamgames.com/doc/store/coming_soon) ·
[lançar](https://partner.steamgames.com/doc/store/releasing) · [Next Fest](https://partner.steamgames.com/doc/marketing/upcoming_events/nextfest) ·
[calendário](https://partner.steamgames.com/doc/marketing/upcoming_events) · [imposto](https://partner.steamgames.com/doc/finance/taxfaq) ·
[Steam Deck](https://partner.steamgames.com/doc/steamhardware/compat)
