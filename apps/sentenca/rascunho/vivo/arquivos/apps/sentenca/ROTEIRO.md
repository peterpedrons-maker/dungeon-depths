# ROTEIRO de «Sentença»: onde estamos e o que vem

Uma página só, para não se perder. **Atualizar a cada commit de sala ou decisão.** O detalhe de cada coisa mora no documento dela
(mapa abaixo); aqui fica só o estado e o próximo passo.

Última atualização: 29/12 (**v459: o pente fino do desempenho nas 112 salas e nas passagens (só o que está perto entra no quadro), a tela de carregamento que não congela, as opções do menu que acendem na hora com o mouse e as opções novas de gráficos (`DESIGN.md` §341); falta o Pedro jogar e repetir o `?bench=1`**; **v458: a qualidade muda sem travar a imagem (era o que travava o teste no PC do Pedro), o Esc fecha a pausa e o caderno, a abertura não dá mais o dado antes da hora, a aula dos botões do mouse e o cursor do jogo (`DESIGN.md` §339–340); falta o Pedro repetir o `?bench=1`**; **v457: escolher a resolução no jogo instalado e o teste de desempenho corrigido, com a régua de 60 quadros (`DESIGN.md` §338); falta o Pedro repetir o `?bench=1`**; **o guia passo a passo da página da Steam e do Discord, com os cinco vídeos curtos novos do texto, que não repetem o trailer (`docs/STEAM.md` §2)**; **v456: o playtest vai só até o capítulo 2, e a demo não leva mais nada dos capítulos de depois (`DESIGN.md` §337)**; **v454: a bateria de testes do jogo ligado, com um vazamento de memória corrigido, e o fim da demo com a lista de desejos (§336)**; **a versão instalável monta e abre** (§334, `instalavel/LEIA.md`); v452: sem Supabase nem GoatCounter (§330), configurações de um tamanho só e termos de jogo (§331), a janela de saves nova com confirmação (§332), o pixel de um tamanho só (§333); v451: o teste de desempenho `?bench=1` mede o jogo inteiro (§329), para os requisitos mínimos da Steam, à espera de quem o rode em computadores de verdade; v450: o jogo publicado já não leva as traduções dos símbolos (§328); o trailer da Steam APROVADO; as capas da loja prontas em `loja/arte/` (`docs/STEAM.md`), à espera do Pedro; v449: o dado da abertura fala mexendo o rosto, no jogo e no trailer (§327); v448: o logo novo, só o nome, com as letras do jogo em pedra e no pixel do jogo (§326); o 6º rascunho do trailer da Steam aprovado e a versão final em 1080p com esse logo, com UM puzzle de fogo e os outros de Eco, giz, Troca e Deslizar (pedido do Pedro; `docs/TRAILER_STEAM.md`); v447: as frases da parede numa laje lavrada, no lugar da moldura fina, com duas frases de porta do capítulo 5 que o relevo cobria (§325), e os murais com gente do padrão de hoje (§324); o trailer na 3ª versão; v446: as anotações do jogador numa etiqueta embaixo de cada símbolo da parede, com a opção ligada, e a placa do Peso sem piscar, §323; o trailer da Steam na 2ª versão, `docs/TRAILER_STEAM.md`; v445: o menu do celular em pé, com o logo ao lado; v444, prints do Pedro no celular: o contorno do dado que vai cair, a tampa do segredo da sala 6 e a grade da sala 4 que as três lousas abrem, §322; v443: o pente fino do jogo inteiro, com a memória que ficava presa ao trocar de metade corrigida, e a lista de conquistas com o aviso no canto, §321; v442: a página dos símbolos do caderno sem casinhas, com o escolhido num círculo de tinta vermelha, §320; v441: as 39 conquistas ligadas no jogo, §319, e o braseiro desde a abertura no tutorial do caderno, §75; v440, aprovada: a face do dado legível de relance: a figura do poder, a fileira na troca e o dado da mão na cor da face, `DESIGN.md` §318; v439: «Cinco Riscos» assina a ideia original, a criação e a direção nos créditos; v438: o carregamento por partes, `DESIGN.md` §317, e os créditos no próprio mural, §316; v437: **o jogo inteiro aberto ao público**, os 7 capítulos e os quatro finais, sem chave na URL; `DESIGN.md` §308).

## O jogo em três linhas
Puzzle de masmorra 3D em primeira pessoa, pixel art. O jogador está condenado por uma sentença escrita numa língua inventada (os Contáveis) e
aprende a lê-la; o dado na mão é o companheiro (o Boato) e cada face é uma mecânica. Sem combate; mundo ligado, estilo Metroidvania.
Sete capítulos, um por face do dado, ~110 salas, 6 a 8 h; cada capítulo termina num altar com uma linha da acusação.

## Os capítulos
| cap. | face | o que o dado faz | salas | estado |
|---|---|---|---|---|
| 1 | Fogo (ACENDER) | acende braseiros e frases; a escrita só aparece à luz | 24 | **completo, publicado**; desde 08/12 a versão **dura** (leis L2/L3, as três últimas salas de §163) é o padrão |
| 2 | Peso (IGUAL) | pesa 2 nas balanças, placas, rodas e cestos; o giz chega no meio | 18 | **publicado** (08/12, sem chave na URL, `DESIGN.md` §182); arte, textos e sons de todas as salas feitos; falta o Pedro jogar |
| 3 | Eco (DE NOVO) | **deixa um eco** que continua fazendo o que ele fazia (decidido pelo Pedro, 30/11; as regras: `DESIGN.md` §192) | 17 | **PUBLICADO em 15/12 (pedido do Pedro), sem chave na URL; `?cap3=0` volta ao jogo de antes. Faltam as gemas 2 e 3 (em feitura) e o Pedro jogar.** Histórico: a planta aprovada; a descida D (§191); o motor do Eco e as salas s1 «Vertigem» e s2 «Temos Visita» (§192); s3 «Sem Resposta» e s4 «Domingo» (§195); a s5 «A Varanda», o 1º respiro (§194), e a ponte 5→6 (§198); a s6 «Do Lado de Lá» (só língua) e a s7 «Arrepio» (a conversa com o eco pelo giz) (§201); a s8 «Ninguém em Casa», a porta-puzzle (§199); a s9 «Pela Metade», o eco no ar (§204); a s11 «Pendurada», a cabine e o cesto do contrapeso (o eco do outro lado da roda; §205; `?cap3=1&ir=pendurada`; a ficha do ábaco da s10 em §205.1) |
| 4 | Troca (EM VEZ DE) | troca o estado de duas coisas ou duas palavras numa frase | 17 | **PUBLICADO (23/12, v401; `DESIGN.md` §280)**, sem chave na URL (`?cap4=0`, só para teste, volta ao jogo que acaba no 3): as 17 salas, a viagem 3→4, a cidade dos ecos, as duas histórias do Contador e o altar do Deslizar; a conta provada por `tools/verify_orcamento.mjs`; no fim, a tela «Continua no capítulo cinco», com «Continuar explorando» |
| 5 | Deslizar (ENTÃO) | define a ordem (A dispara B); a nota dela | 16 | **PUBLICADO (27/12, v437; `DESIGN.md` §308)**, sem chave na URL; o capítulo: §§281–293 |
| 6 | Atravessar (NÃO) | nega: apaga o efeito de outra face | 15 | **PUBLICADO (27/12, v437; §308)**; o capítulo: §§294–304 e §311 |
| 7 | o veredito | a descida, o Juiz, a parede lisa; três finais e o secreto «LANÇAR» | 3 | **PUBLICADO (27/12, v437; §308)**; o capítulo e os finais: §§305–315 |

Orçamento por capítulo (folhas dela, gemas, furos, aparições do Escrivão): `HISTORIA.md` parte F0. A acusação: `HISTORIA.md` parte C.

## Capítulo 2 agora (Peso · «PENA IGUAL CRIME BOATO»)
16 salas de puzzle + 2 respiros. Ferramentas: só Peso nas 3 primeiras (ensinar), Peso + Fogo nas 5 seguintes, Peso + Fogo + giz da s10 em diante.

| sala | nome | estado |
|---|---|---|
| s1 | A Placa | **puzzle refeito no jogo** (07/12, enigmista, DESIGN §171; PUZZLES.md Sala 26; `verify_c2_placa`): a grade também pesa (G1 e G3, fechadas, pisam cada uma na soleira que segura a outra aberta: uma sempre aberta, e fica como o dado a deixou; a grade da porta só se abre com proveito de dentro da galeria; três grades, quatro placas, a janela gradeada, G2 num muro longitudinal); sala de espaço sem julgamento (ninguém fica preso); o plano ao acaso 1 em ~104 mil, o andarilho ~64 min, pensar ~8 min; faixa 3; testada no navegador, PC e celular. O corredor, a planta, a legenda e a passagem 1→2 ficaram. ~~Falta: a arte e o baque na soleira~~ (feitos: a arte, §171.1; o som `gateSill`, §180) |
| s2 | Os Quatro Pratos | **puzzle refeito no jogo** (07/12, enigmista, DESIGN §172; PUZZLES.md Sala 27; `verify_c2_pratos`): a 1ª metade solta ensina a balança; a 2ª é de espaço: quatro balanças grandes de pratos por cima são o chão do fosso (nivelada é ponte; o leve sobe 1,5 m, o pesado desce e é queda), o pilar do meio não mexe; grades do fosso ao teto; 4 colocações numa ordem só, sem beco; o plano ao acaso 1 em ~4,6 bilhões; faixa 3; testada no navegador, PC e celular. ~~Falta: a arte e o ferro do prato~~ (feitos: a arte, §172.1; `panMove`/`panStop`, §180) |
| s3 | O Contrapeso | **puzzle subido no jogo** (07/12, enigmista, DESIGN §178; PUZZLES.md Sala 28; `verify_c2_contrapeso`): as duas rodas IGUAIS (dois pequenos no elevador); a placa num vão de um banco na borda do patamar, a meia altura do poço, que só se alcança de dentro do elevador PARADO no meio (recolher o dado com ele andando); a porta fica aberta e sobe-se pondo o dado na laje B; 1 em 127 mil, andarilho ~4,4 h / 15 min; faixa 3 |
| s4 | A Casa das Máquinas (respiro 1, C7, folha p20) | pronta |
| s5 | A Lousa de Pedra | **puzzle refeito no jogo** (07/12, enigmista, DESIGN §173; PUZZLES.md Sala 30; `verify_c2_lousa_pedra`): o ditado numa lousa 4×4 (TRÊS, CINCO e TODOS em três paredes, cada um lido de frente para a dele; as pedras caídas ficam; o X de barras encadeadas, o elo solta só a de baixo); sem «ACENDER N» e sem cópia; a G2 saiu e a G1 fica erguida; 1 em ~3 × 10¹⁰; faixa 3; testada no navegador, PC e celular. ~~Falta: a arte~~ (feita, §173.1; o baque duplo do X, §180) |
| s6 | As Gangorras | **puzzle refeito no jogo** (07/12, enigmista, DESIGN §174; PUZZLES.md Sala 31; `verify_c2_gangorras`): acender para gastar (oito gangorras, três com pedra; a porta só com DIZER e a cópia, sem «ACENDER UM»: quantos fogos não se diz; o julgamento é o dado de Peso na placa embaixo da cópia; o 8 aceso primeiro, à toa, gasta a que pende 5→8, e a canaleta fixa 4→8 ainda risca a linha nele; depois o 5); a calha que vira quando o braseiro pega: com o dado em cima, gasta; solta, decide ao assentar; 1 em 2048, o testador ideal ~7 h, pensar ~12 min; faixa 3; testada no navegador, PC e celular (errar → recusa → resolver). ~~Falta: a arte e o título dos autos~~ (feitos: a arte, §174.1; FAZER fica, §174.2; a gangorra `troughTip`/`troughStop`, §180) |
| s7 | A Balança Acesa | **puzzle refeito no jogo** (06/12, enigmista, DESIGN §169; PUZZLES.md Sala 32; `verify_c2_balanca_acesa`): a queda acesa e a queda apagada (sete braseiros pendurados; o Fogo nas brasas derruba aceso, na corda à vista derruba apagado; a balança pesa o que caiu, a lei conta o que arde; a porta não diz quantos); faixa 3 (1 em 4374, o testador ideal ~1,8 h, pensar ~15 min); testada no navegador, PC e celular (errar → recusa → resolver). A planta, o furo, a estela, a legenda e a p21 ficaram. ~~Falta: a arte, os textos e o estalo da corda~~ (feitos: a arte, §169.1; as frases, a lei e o 2º achado do E, §169.2; `ropeSnap`, §180) |
| s8 | As Pontes Levadiças | **puzzle refeito no jogo** (06/12, enigmista, DESIGN §170; PUZZLES.md Sala 33; `verify_c2_levadicas`): passar do ponto e acertar (cinco cordas em cadeia por ponte; o contrapeso da X e da Y fica numa caixa no alto com a ponte no fundo: ela só sobe pelo Fogo, passando do ponto, e se acerta pelo contrapeso que aparece; a Z fica IGUAL embaixo e sobe com o dado na volta; a placa julga «IGUAL TODOS»); faixa 3 (1 em 1728, o testador ideal ~3 h, pensar ~15 min); testada no navegador, PC e celular (errar → recusa → resolver). A planta, a volta, o nicho, o nome e a legenda ficaram. ~~Falta: a arte, a lei e as pedras caindo~~ (feitos: a arte, §170.1; a lei, §170.2; a cascata de `stoneFall`, §180) |
| s9 | A Gaiola | **virou passagem** (07/12, enigmista, DESIGN §179; PUZZLES.md Sala 34; `verify_c2_elevador`): a gaiola sobe pela manivela (de fora chama, de dentro leva), provado de todo estado; o puzzle de antes ficou como o caminho sem a manivela, único (k2). **Decidido (Pedro, 07/12): fica como caminho opcional**, sem recompensa e sem contar como segredo |
| — | a cena do giz (2º andar da Biblioteca) | pronta |
| s10 | O Arquivo Alto | **puzzle refeito no jogo** (06/12, enigmista, DESIGN §167; PUZZLES.md Sala 35; `verify_c2_arquivo`): as frases que pesam (os boatos são doze tábuas de madeira nas bacias; o Fogo queima a tábua e a tira do prato e da conta da lei; as frases ACENDER falam do próprio fogo; a lisa do CRIME que o giz lê; é preciso queimar o boato verdadeiro); faixa 3 (1 em 8192, o testador ideal ~11 h, pensar ~20 min); testada no navegador, PC e celular (errar → recusa → resolver). A planta, as estantes, o ensino, a tábua mais velha e a p23 ficaram. ~~Falta: a arte e os textos~~ (feitos: a arte, §167.1; as doze frases e a lisa, §167.2) |
| s11 | O Mirante dos Pesos (respiro 2, C8, folha p24) | pronta; **a C8 nova no jogo** (05/12, opção A do Pedro, DESIGN §156: a lona que o Fogo queima, a capa polida que só o giz esfregado mostra, as placas que travam; a gema `c8` continua aqui); **arte feita** (05/12, cenógrafo, DESIGN §156.1: a lona como entulho, a lingueta à vista, o polido em véu) |
| s12–s14 | A Lacuna · A Lousa de Giz · O Móbile (o 4º furo da face 4) | prontas |
| s15 | A Balança que Fala (na tela «A Balança dos Cestos»; 3ª gema, `esc`) | **puzzle refeito no jogo** (06/12, enigmista, DESIGN §166; PUZZLES.md Sala 40; `verify_c2_cestos`): as cordas cruzadas (seis arcos com duas roldanas; a ALTURA de cada coisa pela regra da roda é a informação que falta; o recolhido só cai depois do par, no outro prato); faixa 3 (1 em 3456, o testador ideal ~31 h, pensar ~20 min); testada no navegador, PC e celular (errar → recusa → resolver). A planta, a borda, o Escrivão, a gema, a legenda e a arte do §142.6 ficaram. ~~Falta: a arte e os textos~~ (feitos: a arte, §166.1; as frases e a legenda, §166.2) |
| s16 | O Fio Pesado (o tempo do fogo: o dado acende e, enquanto o fogo desce a parede, pesa) | **pronta**: puzzle, arte e textos (05/12: os textos do narrador, DESIGN §143.8: legenda «Fuligem até o teto.», o nome e o erro confirmados, sem pensamento nem fala; a folha **p26** no segredo da laje que a cal contorna no escuro, perto da entrada; antes: puzzle trazido do patch e conferido pelo enigmista, DESIGN §143.6; a arte, §143.7: as canaletas de parede num cordão de pedra com fuligem, o brilho da frente de fogo, as prateleiras do óleo, o contrapeso da porta que desce quando ela abre; resolvida no navegador com arremessos de verdade, PC e celular) |
| s17 | O Ensaio (a Casa pesa duas vezes: a 1ª pesagem escolhida pela 2ª; o V, o braço e o fundo do QUATRO) | **puzzle refeito no jogo** (06/12, enigmista, DESIGN §165; PUZZLES.md Sala 42; `verify_c2_ensaio`): a régua nova, faixa 4 (1 em 6750, o testador ideal ~58 h, pensar ~35 min); as duas linhas na porta, três V, três coisas nos braços, a frase no fundo do QUATRO; testada no navegador, PC e celular (errar → recusa → resolver). A planta, a grade, a p27 e a arte do §157.5 ficaram. ~~Falta: a arte e os textos~~ (feitos: a máquina e o fundo do QUATRO, §165.1; as linhas da porta e do fundo, a conferência do narrador no fim da §165.1) |
| s18 | A Balança Grande: o fim, o altar do Eco, a linha 2 | **puzzle no jogo** (06/12, enigmista, DESIGN §160; PUZZLES.md Sala 43): a viga da PENA em T, os quatro V, o CINCO e as pedras nos braços; o elo fraco fechado (a lisa é o boato **verdadeiro** que falta: sem esfregar, a lei dá contradição); 1 em 1944, o testador ideal ~11,8 h; a sala na planta (o salão, sem mudar nada) e ligada à s17 (o pano da grade saiu); vídeo `docs/videos/s18.mp4`; a arte do salão e os textos feitos (06/12, §160.1). **O altar do Eco e o fecho no jogo** (06/12, enigmista, DESIGN §161): a aceitação racha a pedra do altar (a porta não abre); a linha 2 a giz, «Que crime?», o dado volta com a face do **Eco** (o glifo DE NOVO, no dado e no caderno, salvo no marco `eco`); «PLACA» e a placa sobe; o Peso nela abre a porta. **Pronta** (a arte do altar e do relevo de JULGAR, §161.1; o «Agora são três.» revisto pelo narrador, §161, `docs/cap2/textos.md` §5; o som, §162) |
| — | a passagem 2→3 | **a metade de fecho no jogo** (06/12, §161): a balança oscila e volta ao IGUAL, o cartão «DOIS · A Medida» com a linha 2, o fim da demonstração. **Sem tela preta desde 13/12 (§191):** o cartão por cima da imagem e a tela de fim por cima dele; **com `?cap3=1`, a descida «Até a Rocha»** (a escada de um lance só, da cantaria à rocha) e «TRÊS · As Testemunhas» perto do pé; link de teste `?cap3=1&ir=rocha` |

Cada sala: enigmista (puzzle + verificador) → cenógrafo (arte) → narrador (textos), um commit por etapa. Fichas: `docs/cap2/puzzles.md`.
**Cuidado com a repetição (pedido do Pedro, 30/11):** um tipo de puzzle pode voltar, mas sempre mais complexo. As balanças e os cestos voltam
muito neste capítulo; o enigmista mantém a tabela «o que cada sala traz de novo» em `docs/cap2/puzzles.md` e a escada dos cestos (s15, s17,
s18; em 06/12 as três viraram ideias diferentes: a s15 lê a roda e amarra a corda, §166; a s17 pesa duas vezes, §165; a s18 assenta duas vigas, §160).

## Capítulo 4 (Troca · «QUATRO · O Nome» · PUBLICADO em 23/12, v401)
A planta aprovada (`docs/cap4/planta.md`), os puzzles projetados pelo enigmista (`docs/cap4/puzzles.md`). As salas entram na METADE B do mundo
(§234) e a viagem do fim do capítulo 3 chega na s1. Links de teste (o `cap4=1` já não é preciso): `?cap4=1&ir=pedrasolta`, `?cap4=1&ir=obraparada`, `?cap4=1&ir=colunasdeitadas`, `?cap4=1&ir=nave`,
`?cap4=1&ir=ondeaaguacai`, `?cap4=1&ir=porcimadascasas`, `?cap4=1&ir=opatiopartido`, `?cap4=1&ir=entulho`, `?cap4=1&ir=apedramaisvelha`, `?cap4=1&ir=osqueficaram`, `?cap4=1&ir=todoscontramim` e `__mdd.viagem()`.

| sala | chave (na tela, o nome dela: `docs/cap4/textos.md`) | estado |
|---|---|---|
| P | Mais Fundo (a viagem) | **feita** (§239: a cabine, o poço, o som, o cartão «QUATRO · O Nome»); chega na chegada da s1 |
| s1 | Pedra Solta · na tela «Emparedada» (PUZZLES.md Sala 62) | **graybox no jogo** (20/12, §240.2; `verify_c4_pedrasolta`): a marca espera o jogador atravessar; resolvida no navegador com arremessos de verdade; colisão sem buraco. O nome e a legenda (narrador, 20/12). **A arte** (cenógrafo, 20/12, §241: o portal da cabine, o fosso com água e as lajes caídas, o templo do tablado, o líquen). **Falta:** os sons da Troca (sonoplasta), o Pedro andar |
| — | o corredor s1 → s2 | **a pergunta q19, MENTIRA, no jogo** (`story/quiz.ts`; as opções confirmadas pelo narrador, 20/12) |
| s2 | A Obra Parada · na tela «Desculpe o Transtorno» (PUZZLES.md Sala 63) | **graybox no jogo** (20/12, §240.3; `verify_c4_obraparada`): o estado vai junto e o lado da troca decide; a recusa e o «trancado fora» testados; colisão sem buraco. O nome, a legenda e a frase do lintel conferida (narrador, 20/12). **A arte** (cenógrafo, 20/12, §241: a fachada em ruína, a obra, a poça do átrio, o líquen; o monte baixo na ponta leste; a trava da grade com o ferrolho). **Falta:** os sons, **o gancho do motor da conversa pelo giz com o eco** (o texto e o roteiro do gesto prontos: `docs/cap4/textos.md` §3), o Pedro andar |
| s3 | Colunas Deitadas · na tela, por ora, o nome da planta (PUZZLES.md Sala 64) | **graybox no jogo** (20/12, §243; `verify_c4_colunasdeitadas`): as casas de PALAVRA (`trocaPalavras`), a escada (três trechos) e o boato como lousas-painel, a Casa que ergue os fustes na ordem da frase, inteira ou nada; a solução e o erro típico (a ordem talhada) testados andando e arremessando; colisão sem buraco. **Falta:** a arte (o monte, a cruz escondida do chão), o nome, a legenda e as duas frases (narrador), os sons, o Pedro andar |
| — | o corredor s3 → s4 | **a pergunta q20, EM VEZ DE, no jogo** (`story/quiz.ts`; as opções do roteiro de cenas, provisórias até o narrador) |
| s4 | A Nave · na tela, por ora, o nome da planta (PUZZLES.md Sala 65) | **graybox no jogo** (20/12, §243; `verify_c4_nave`): a balança da porta é a `makeScale` (agora lê o peso das casas e o eco), a alta é da sala, a galeria; o dado e o eco seguram o berço alto e o dado pousa sobre o eco (conferido); a solução e o erro típico («a alta já está quase») testados; colisão sem buraco. **Falta:** a arte, o nome e a legenda (narrador), os sons, o Pedro andar |
| — | o corredor s4 → s5 (12 m, de propósito) | **no jogo** (21/12, §249): a porta da Nave dá nele; a água da s5 se ouve no fim da nave (§272) |
| s5 | Onde a Água Cai · na tela «Corda Bamba» (respiro 1, sem puzzle) | **feita** (cenógrafo, 21/12, §249): a ponte do templo quebrada e a coluna tombada sobre o abismo, a cachoeira por cima da parede partida, o rio 24 m abaixo até o arco, o feixe do furo 1 atravessando o vapor; cair da coluna → o escuro e a volta à cabeceira; colisão sem buraco. O nome, a legenda («Até o ar está molhado.»), a p35 e o achado de MEDO: narrador, 21/12 (`docs/cap4/textos.md` §11). **Falta:** o som da queda e do rio (sonoplasta), o Pedro andar |
| — | o corredor s5 → s6 (6,5 m) | **no jogo** (21/12, §250): a porta leste da s5 deixou de estar tampada |
| s6 | Por Cima das Casas · na tela, por ora, o nome da planta (PUZZLES.md Sala 67) | **graybox no jogo** (21/12, §250; `verify_c4_porcimadascasas`, a regra em `scene/porcimaLeitura.js`, a mesma do verificador): os três ecos como peça (o gesto muda com as pedras no fim do laço, `Eco.gesto`; a cópia da pedra em pontos na mão), as seis tábuas de argola com a frase, as pedras GRANDE e PEQUENA com o nome, o banco vazio e o guincho, o cabide, a laje partida com a vista (`views`; um fundo pintado a 7 m até a s10 existir), a porta com a argola; a solução e o erro típico testados, dez arremessos de verdade, a auto-mira no PC e no celular emulado (a prateleira não precisou de lousa-painel); colisão sem buraco. **Falta:** a arte (cenógrafo), as frases, o nome, a legenda e a q21 (narrador), os sons (sonoplasta), o Pedro andar |
| — | o corredor s6 → s7 | **a pergunta q21, ESCOLHER, no jogo** (`story/quiz.ts`; as opções do roteiro, provisórias até o narrador); desde a §252 a porta da s6 dá no corredor da s7 e a pergunta vem nele |
| s7 | O Pátio Partido · na tela, por ora, o nome da planta (PUZZLES.md Sala 68) | **graybox no jogo** (21/12, §252; `verify_c4_patiopartido`, a regra em `scene/patioLeitura.js`, a mesma do verificador): as estelas de duas faces (colar «estela»), a tela, o portão com a argola, a laje DOIS/CINCO na corrente, os umbrais do arco; **a gema 4** (`patio`) no nicho com a argola, as quatro frases com lousa-painel; a solução, o erro típico, a gema e a recusa dela testados no navegador; colisão sem buraco. **Falta:** a arte, as palavras, o nome e a legenda (narrador), os sons, o Pedro andar |
| — | o corredor s7 → s8 | no jogo (nada nele, como diz a planta) |
| s8 | Entulho · na tela, por ora, o nome da planta (PUZZLES.md Sala 69) | **graybox no jogo** (21/12, §252; `verify_c4_entulho`, o fogo em `scene/entulhoFogo.js`, o mesmo do verificador): as dezessete vigas de madeira ou pedra (colar «viga»), o braseiro aberto e a boca como casas de FOGO, as canaletas com o fogo correndo, a abóbada que cai e a recusa, a Troca que quica na corrida, a lousa-painel da porta, o cimbre refeito a cada entrada (as trancas recolhidas com a porta aberta); **o segredo D3**: o monte que afunda e o nicho com a parede do mural pronta e o lugar da p39; a solução, o erro típico e o segredo testados no navegador; colisão sem buraco. A porta dá no corredor da s9 (uma luz enquanto ela não existe). **Falta:** a arte e o MURAL no traço do Contador (cenógrafo), a p39 em `herpages.ts`, o nome e a legenda (narrador), os sons, o Pedro andar |
| — | o corredor s8 → s9 (6 m) | **no jogo** (21/12, §254): a porta da s8 deixou de dar numa luz e chega ao patamar da s9 |
| s9 | A Pedra Mais Velha · na tela, por ora, o nome da planta (PUZZLES.md Sala 70) | **no jogo, com a arte** (21/12, §254, §255: a cela do templo de antes; `verify_c4_pedramaisvelha`, a regra em `scene/pedraLeitura.js`, a mesma do verificador): o patamar, o furo 2 no chão do caminho, o arco sozinho, a pedra no estrado com «ALGUÉM ACENDER CASA ?» e o braseiro fechado aceso, a porta do balcão (a argola) com a verga e os quatro registros, as lousas-painel da pedra e da porta; a recusa (o óbvio) e a solução testadas no navegador (o pensamento «Quase a minha linha.» no «sim»); **o segredo**: o entulho que cai, o vão, a lâmpada do nicho, a lei «JULGAR IGUAL LANÇAR CONFIRMADO» que só aparece com o fogo lá (o achado de LANÇAR) e o lugar da p36; colisão sem buraco. **Falta:** a arte (cenógrafo), a p36 em `herpages.ts`, os registros, o nome e a legenda (narrador), os sons, o Pedro andar |
| — | a porta do balcão → a s10 | **no jogo**: a porta da s9 sai pela parede sul (a da frente: `doorFrame('F')`, novo) e dá no balcão da s10, que se entra pelo alto da parede norte (`entryFrame('B')`, novo) |
| s10 | Os Que Ficaram · na tela, por ora, o nome da planta (respiro 2; PUZZLES.md Sala 71) | **no jogo, com a arte** (21/12, §254, §255: a cidade nas paredes; a porta de H3 corrigida; `verify_c4_osqueficaram`, a regra da gema em `scene/cidadeNomes.js`, a mesma do verificador): o balcão e a escada das fachadas (os terraços em quatro lances que voltam, andada no navegador do balcão ao chão), a praça, a rua do canal e o cais, o canal do arco do rio à queda no cais, as três casas com a mesa da família e a parede da família (a conversa pelo giz por casa), **a gema 3** (`cidade`) na tampa do canto escondido, a mesa de lance embaixo do furo 3, o sino mudo e a placa, o lugar do Contador, o lema e o beco, os lugares da p37 e da p38, ELE no tampo de H3, o poço do elevador (a cabine parada, o portão fechado), a volta do altar e o portão do cap. 5 (fechados); os 35 ecos (12 perto, 23 longe num desenho só); a gema testada no navegador pela solução (e a recusa da tampa); colisão sem buraco. A saída para a s11 acaba numa luz. **Falta:** a arte da cidade (cenógrafo), o Contador e as histórias, o sino que badala (cenas), a viagem do elevador (motor), a p37 e a p38 em `herpages.ts`, os nomes, a legenda e os outros dois pensamentos (narrador), os sons, o Pedro andar |
| s11 a s17 | Rua sem Saída · Arquivo Morto · Subsolo 2 · Estufa · Goteira · Banho de Sol · Sem Fôlego (PUZZLES.md Salas 72 a 78) | **no jogo, com a arte** (22/12, §270 a §273) |

**O motor da Troca** (§240.1): `engine/troca.ts`, a regra do toque em `scene/trocaRegra.js` (conferida contra o modelo por `verify_troca`), a
auto-mira das casas, o ✕, a troca à vista, `ctx.troca`, `__mdd.troca()`. Os sons estão prontos (§272); o desenho do ✕ é provisório.

**A conta do orçamento** (a planta §7, o que as salas feitas já cumprem):
- **P:** o cartão «QUATRO · O Nome» na descida e a viagem: feitos (§239).
- **s1:** nada a cumprir além da chegada (sem gema, furo, folha, eco, pergunta; Escrivão força 0): cumprido.
- **corredor s1 → s2:** a **q19 (MENTIRA)**: feita (1 de 3 perguntas do capítulo).
- **s2:** o **eco da obra parada (C4.1)**: no jogo como cenário (o muro baixo e o gesto de assentar; 1º eco do capítulo); **a conversa pelo giz e o pensamento «Ainda está
  construindo.»: feitos (22/12)**; sem gema, furo, folha, pergunta; Escrivão força 0: cumprido.
- **s3:** nada na sala (sem gema, furo, folha, eco nem Escrivão; força 0): cumprido. **Corredor s3 → s4:** a **q20 (EM VEZ DE)**: feita, com as
  opções provisórias (2 de 3 perguntas do capítulo).
- **s4:** nada (a planta não põe nada nela; é o lugar de parar e olhar da 1ª metade): cumprido.
- **s5:** o **respiro 1**: feito; o **furo 1 (E) da face 6**: feito (`skyHoles`, (15,5; -17,5) no mundo, no mapa do caderno; 1 de 6); a **folha p35** (no
  caminho): no jogo (narrador, 21/12; 1 de 6); o **achado de MEDO**: feito (a palavra no marco da cabeceira e o dado que diz `medo` no meio
  da coluna; `textos.md` §11); a coincidência da luz fria (a cachoeira no tom do feixe, `textos.md` §10): feita; momento de história
  (parar e olhar): feito. Sem gema, eco, pergunta nem Escrivão: cumprido o que é do cenógrafo.
- **s6:** os **ecos como peça** (três: quem escolhe, quem conta, quem pega; e o lugar vazio do quarto): feitos (nenhum fala do Escrivão; força 0);
  o **achado de ESCOLHER** (a tábua verdadeira em cima de quem escolhe, no começo) e o de **ESCOLHA** (o rótulo da bancada): feitos (as frases e o
  rótulo são as propostas do enigmista, o narrador revisa); a **vista da praça pela laje**: feita com o fundo pintado (a praça de verdade quando a
  s10 existir, `views`); **corredor s6 → s7:** a **q21 (ESCOLHER)**: feita, com as opções provisórias (3 de 3 perguntas do capítulo). Sem gema,
  furo, folha, segredo, pensamento nem Escrivão: cumprido.
- **s7:** a **gema 4** (`patio`, língua: «PEDRA DOIS IGUAL PEDRA CINCO»): feita (1 de 4 do capítulo); sem furo, folha, eco, pergunta nem Escrivão
  (força 0): cumprido. **Corredor s7 → s8:** nada (a planta não põe nada nele).
- **s8:** o **segredo D3** (o mural da estrela que caiu, atrás do monte do sudeste): o segredo feito, o nicho e a parede do mural prontos; **FALTA o
  desenho do mural** (cenógrafo, no traço do Contador) **e a folha p39** (o lugar está pronto: ela aparece quando o narrador a puser em
  `herpages.ts`; o texto já está no roteiro C4.3); sem gema, furo, eco, pergunta nem Escrivão (força 0).
- **s9:** o **momento de história** (a pedra de origem: a pergunta que vira «VOCÊ ACENDER CASA ?» com as mãos do jogador; o pensamento «Quase a minha
  linha.» quando a porta aceita): feito; o **furo 2 (C)**: feito (`skyHoles`, no chão do caminho; 2 de 6); o **segredo** (a lei perdida «JULGAR
  IGUAL LANÇAR CONFIRMADO», **o achado de LANÇAR**, a 2ª aparição; o desenho): feito; **a folha p36: o lugar pronto** (no nicho, aparece à luz da
  lâmpada quando o narrador a puser em `herpages.ts`; o texto já está no roteiro C4.4). Sem gema, eco, pergunta; Escrivão força 0: cumprido.
- **s10:** o **respiro 2**, sem trava: feito; o **furo 3 (F)** sobre a mesa de lance: feito (3 de 6); a **gema 3** (`cidade`, eco e giz): feita (2 de 4
  do capítulo); o **achado de ELE** (a tabuinha no tampo de H3 com a mão que aponta a cadeira vazia): feito; **o lema** (eco): feito; **os ecos**: 35
  (12 perto, 23 longe), a conversa pelo giz por casa; os pensamentos «Uma cidade inteira, sem um barulho.» (o balcão) e «Respondeu com o braço.» (o
  1º NOME): no jogo (2 de 4 da cidade); **o lugar** do Contador, do sino mudo e da placa, do elevador e do portão do cap. 5: feitos; **FALTAM** a cena
  do Contador e a história 1 (o sino), a viagem do elevador, o sumiço no meio do gesto, os outros dois pensamentos (o do Contador), **as folhas
  p37 e p38** (os lugares prontos, à espera de `herpages.ts`; os textos no roteiro C4.5). Escrivão força 0.
- **s11 «Rua sem Saída»** (chave «Portas Iguais»): pronta (puzzle, arte, textos; 22/12). O marco `portas` (o sino da cidade lê). Um eco como peça. Sem gema, furo, folha
  nem Escrivão: cumprido.
- **s12 «Arquivo Morto»** (chave «Sem Nome»): pronta (puzzle, arte, textos; 22/12). **A aparição do Escrivão** (força 3, a única do capítulo): feita, as duas versões (`DESIGN.md` §270);
  os pensamentos dela: 4 por versão; CONDENADO avistado: cumprido.
- **s13 «Subsolo 2»** (chave «Debaixo do Templo»): pronta; o **furo 4 (B)**: feito.
- **s14 «Estufa»** (chave «Verde»), o **respiro 3**: pronta; o **furo 5 (A)**, a **gema 1 (C10)** e a **folha p40** (caminho): feitos.
- **s15 «Goteira»** (chave «Embaixo do Rio»): pronta; os ecos como peça. **s16 «Banho de Sol»** (chave «Céu Pequeno»): pronta; o **furo 6 (D)**: feito.
- **s17 «Sem Fôlego»** (chave «Quatro Linhas»): pronta; as quatro linhas da sentença, o altar da face 5, a saída para a cidade e o cartão do fecho (`DESIGN.md` §273).
- **O capítulo, até aqui:** gemas 4 de 4 (s7, s10, s14 e a do Museu dos Nomes, na volta: `docs/cap4/puzzles.md` §18); furos 6 de 6; folhas 6 de 6 (e a p22, no Museu); segredos de volta: o D3 da
  s8, o Museu e a p22 (pelo elevador da cidade, com um eco a mais na Biblioteca; 22/12); perguntas 4 (com a de NOME); respiros 3 de 3; Escrivão 1 de 1; achados de palavra 5; momentos de história 5 (s5, s9, s10, s12, s17);
  pensamentos até 11 (decidido em 22/12, §270).
- **Feito (22/12):** o Contador conta os moradores no muro da praça, com o pensamento do peito, e os ecos somem no meio do gesto (`rooms/c4conta.ts`; `docs/cap4/arte.md`); os caminhos de fogo de todas as salas (§274); o mapa com as duas metades e as seis faces (§275); a conversa a giz com o eco da s2.
- **As duas histórias do Contador em filme a giz (23/12, pedido do Pedro), APROVADAS e publicadas (v400):** «O Que Ele Contou» (o sino depois da s11; «ficou perfeita») e «Noite em
  Claro» (depois do altar da s17; «Ficou perfeito. Parabéns.»). Roteiro, leituras às cegas e regras: `docs/cap4/historias_contador.md`; técnica: `DESIGN.md` §279. A tela é
  `ui/conto/FilmeScreen.tsx`, a praça e o sino `rooms/c4historia.ts`, as gravuras em «Conversas», os desenhos do muro `src/scene/muralHistorias.ts`. Para ver: `?vitrine=conto&h=1` ou `2`.
  **Não mexer mais nos planos delas.** Falta: medir num celular de verdade; a 3ª história (a estrela), do capítulo 5, está feita e no jogo (`DESIGN.md` §288).
- **O ritmo das revelações (análise pedida pelo Pedro, 23/12; ele: «eu também acho que está bom nesse ritmo»; `HISTORIA.md` K4):** os dois filmes ficam como estão. **A história do
  Juiz sai do capítulo 5 e vai para o 6.** No capítulo 5 fica só a da estrela, que tem de contar algo que a abertura e o mural da s8 ainda não mostraram (a planta do 5 propõe o quê).
  Ver um filme direto: `?vitrine=conto&h=1` (ou `h=2`); quadros: `node tools/conto_quadros.mjs`.
- **PUBLICADO (23/12, pedido do Pedro):** a conta do capítulo inteira (`node tools/verify_orcamento.mjs`) e os salvos de antes conferidos (quem parou na tela de fim do capítulo 3 abre
  o jogo nela, sai pela porta e desce; `DESIGN.md` §280).
- **Ficou para depois:** o Pedro jogar do começo ao fim e ouvir os sons do capítulo (§272, `docs/cap4/som.md`); medir num celular e com um controle de verdade; MEMÓRIA precisa de mais um
  achado no caminho obrigatório antes do capítulo 6. **O próximo:** a PLANTA do capítulo 5: **APROVADA pelo Pedro em 23/12** (`docs/cap5/planta.md`,
  `docs/cap5/planta_cap5.png`; um abismo no meio, visto quatro vezes; a história da estrela vira «a manhã dos baldes»). **O motor do
  Deslizar** (`engine/entao.ts`, `DESIGN.md` §281) está feito e testado; os nomes das 16 salas (`docs/cap5/textos.md`) e o roteiro do filme da estrela, «Balde de Água Fria»
  (`docs/cap5/historia_estrela.md`), escritos. Os sons do Deslizar e das salas 1 e 2 (`docs/cap5/som.md`):
  **aprovados pelo Pedro em 23/12**. A sala de teste do abismo (`?vitrine=abismo`, `DESIGN.md` §282) está feita: medir de novo com a máquina livre. As **salas 1 e 2** estão feitas
  (puzzle, arte `DESIGN.md` §283, sons, textos; `tools/verify_c5_jogo.mjs` as resolve no jogo), atrás de `?cap5=1`, no ar desde a v402: **o Pedro anda nelas** pelo link
  `?cap5=1&ir=pedramolhada` ; ele pediu a 3 e a 4 em 23/12 («Pode.»). A conta do capítulo sai em `node tools/verify_orcamento.mjs` (atualizada a cada sala); de duas em duas, com link de teste para o Pedro.
  **Salas 3 a 6** no ar (`DESIGN.md` §284 a §288). **Salas 7 «Boca Seca» e 8 «Com Licença»** (23/12, `DESIGN.md` §289): puzzle, arte, sons (aprovados pelo Pedro) e textos no ar na v407,
  por `?cap5=1&ir=bocaseca` e `?cap5=1&ir=comlicenca`. Orçamento: a s7 cumpre o achado e a pergunta IR e o título OUVIR; a s8, o título ESPERAR, a 2ª aparição do Escrivão e o
  dado que conta os passos. **Salas 9 «Bem Encerado» e 10 «Encosta»** (na tela «Sofá»; `DESIGN.md` §290) no ar na v408, por
  `?cap5=1&ir=bemencerado` e `?cap5=1&ir=encosta` (tudo aprovado pelo Pedro, 23/12, sons incluídos). Orçamento: a s9 cumpre a folha p42, o achado de MEMÓRIA, FORTE e FRACO, dois ecos, a
  pergunta LEMBRAR e o título BOM; a s10, o respiro 2, a 3ª aparição do Escrivão e a conversa a giz (à «VOCÊ NOME ?» ele **não responde**: decisão do Pedro, 23/12).
  **Salas 11 «Quem Vem Lá» (na tela «Casa Cheia») e 12 «Parapeito» («Lugar na Janela»)** (`DESIGN.md` §291) no ar na v410, por `?cap5=1&ir=quemvemla` e
  `?cap5=1&ir=parapeito`; os sons aprovados pelo Pedro. Orçamento: a s11 cumpre os ecos como peças, VIR ensinado e a que veio antes ao longe (o pensamento «Ele estava lá.»); a s12, o dado que
  desce o abismo e a folha p43. **Em feitura: as salas 13 «O Abismo» e 14 «Cinza Fria»** (a forma simples no ar na v410; os textos prontos; os sons
  aprovados pelo Pedro; a arte da entrada do tobogã, com o Contador, **aprovada pelo Pedro** em 24/12, e o resto da arte pronto no mesmo dia: a descida, a chegada ao lago, as calhas da s12 em pedra e a s14 inteira, `DESIGN.md` §292; publicadas com a chave em 24/12, v411; faltam o olho do Pedro e o aparelho de verdade). **Salas 15 «Quase Sem Som» (na tela «Pé Ante Pé») e 16 «Cinco Linhas» («Nó na
  Garganta»):** o puzzle, a gema 3, o altar do Atravessar, o fecho, os textos e a arte prontos (24/12, `DESIGN.md` §293); os sons também. **A gema 4** (O Fogo que Corre, cap. 1, com a face 5; `?cap5=1&ir=seguir`; `docs/cap5/puzzles.md` §17): o puzzle, a frase, a arte e o som prontos (24/12).
  **Sons das salas 15 e 16, da gema 4 e a música «Degrau por Degrau»:** aprovados pelo Pedro em 24/12 (`docs/cap5/som.md`), no ar desde a v414 (atrás de `?cap5=1`).
  **Falta para abrir o capítulo 5:** o olho do Pedro nas salas 12 a 16, um celular de verdade, o `--tudo`, gravar o mapa (`bake_mapa.mjs --cap5 --grava`) e o OK dele para tirar a chave.
  **A PLANTA DO CAPÍTULO 6:** **APROVADA pelo Pedro em 24/12**, com a regra do NÃO e o FECHAR nas duas grades do capítulo 3 (`docs/cap6/planta.md`, `docs/cap6/planta_cap6.png`,
  `tools/planta/planta_cap6.py --checar`). **Feito, em forma simples (24/12):** o motor do NÃO, o portão PEQUENO e as salas 1 e 2, atrás de `?cap6=1`, resolvíveis e provadas (`docs/cap6/puzzles.md`, `DESIGN.md` §294). **Pronto nelas (v415):** a arte em duas rodadas (`docs/cap6/arte.md`), os ecos ralos e os sons: aprovados pelo Pedro em 24/12. **As salas 3 e 4** prontas (v416): puzzle e cena (`DESIGN.md` §295), arte e sons aprovados pelo Pedro em 24/12. **As salas 5 e 6** prontas (v417): puzzle, o elevador da cidade e a gema 1 (`DESIGN.md` §296, `docs/cap6/puzzles.md` §§6 e 7), arte (`docs/cap6/arte.md`) e sons. **O filme 4 do Contador,** «Perguntar Não Ofende» (o Juiz; `docs/cap6/historia4.md`, `DESIGN.md` §297), na praça, chamado pelo elevador da s5 (v417). **As salas 7 e 8** prontas (v418): puzzle e cena (`DESIGN.md` §298, `docs/cap6/puzzles.md` §§8 e 9; textos em `docs/cap6/textos.md` §§9 e 10; na 8, sem música); sons aprovados pelo Pedro em 25/12; arte aprovada pelo Pedro em 25/12 (`docs/cap6/arte.md`). **As salas 9 e 10** (autorizadas pelo Pedro em 25/12) prontas (v419): puzzle (`docs/cap6/puzzles.md` §§10 e 11; `DESIGN.md` §299), com a gema 2 (C12); textos prontos; sons e arte aprovados pelo Pedro em 25/12; SEMPRE com figura no corredor 8→9, lida às cegas; falta medir a s9 num celular de verdade. As frases que passam das pontas da lâmina na s2 (d1, d2, d4), s3 (e4) e s7 (D3): ajuste autorizado pelo Pedro em 25/12, feito (v420; com a C1 da s2 e a D4 da s7, que cabiam justas; `verify_c6_frases.mjs`). **As salas 11 e 12** prontas (v421): puzzle, a gema 3, a mesa dela e DENTRO (`docs/cap6/puzzles.md` §§12 e 13), textos, e sons e arte aprovados pelo Pedro em 25/12; as escadas da 11 refeitas (49 graus) e conferidas por `verify_c6_escadas.mjs`; falta o celular de verdade (a 11 vista do alto passa um pouco dos 200 desenhos). **As salas 13 e 14** prontas (v422): a 13 («Deu Branco») e a 14 («Depois de Você»), sem puzzle, com a cena jogável de ponta a ponta (`docs/cap6/puzzles.md` §§14 e 15, `docs/cap6/textos.md` §§15 e 16, `verify_c6_limiar.mjs`), os quadros das Conversas, os sons e a arte (aprovada pelo Pedro em 26/12); a 14 fica sem o tema do Escrivão (`&tema14=1` só para comparar). **A sala 15** («Fim da Linha») em forma simples, jogável do começo à tela do fim (`docs/cap6/puzzles.md` §16, `DESIGN.md` §302), com os textos, a música do último altar e os sons aprovados (26/12); a arte em feitura. **Em feitura:** a gema 4 no Arquivo Alto (`docs/cap6/gema4.md`, autorizada em 26/12) e a 5ª história do Contador, «Tamanho Único» (`docs/cap6/historia5.md`, roteiro aprovado em 26/12, com a sombra). **Falta ao capítulo 5** um verificador de língua como o do 6 (`verify_c6_vocabulario.mjs`). **Arrumar:** o título da 3ª e da 4ª história sai cortado no caderno (16 letras). **O capítulo não tem música até o último altar** (Pedro, 24/12; `docs/cap6/som.md`): uma nota no cartão, depois só o som do lugar. Os sons das salas 1 e 2, do portão e a nota do cartão: aprovados pelo Pedro em 24/12. Os nomes das 15 salas
  e as frases das lâminas estão escritos (`docs/cap6/textos.md`); na tela, a 1 é «Folha de Rosto» e a 2, «Loja de Louça».
  **Feito (24/12):** os altares dos caps. 4 e 5 em «Conversas» (quem já passou do altar os recebe ao carregar, pelo `marco`).
  **A sombra de quem joga (26/12, v423, pedido do Pedro):** refeita no jogo inteiro com corpo de gente (`DESIGN.md` §303).
  **A SALA 15 DO CAPÍTULO 6, «Fim da Linha» (26/12, v424):** puzzle, altar, os vinte lances, a volta à s1 e a porta da luz com a arte acabada (`docs/cap6/arte.md`). **A gema 4** (O Arquivo Alto,
  com o NÃO), a 5ª história do Contador e a porta que se lê da escada: feitas e no ar atrás da chave (v425 e v426, `DESIGN.md` §304). **O capítulo 6 está completo;** falta vê-lo num celular de verdade.
  **O CAPÍTULO 7 E OS QUATRO FINAIS (26/12, v428, com `?cap7=1`):** as três salas (Sem Corrimão, Cadeira Cativa, De Cara para a Parede) com puzzle, arte, som e textos; os quatro finais, os créditos e a
  volta à parede (`DESIGN.md` §305 e §306, `docs/cap7/`). Pedido do Pedro: o braço do Escrivão é o corpo de verdade, debruçado (nada estica), e a sentença acende na pedra clara do trono, lida em silêncio.
  O capítulo 4 ficou muito mais leve (corte pela porta e pelo reflexo, `docs/cap6/peso.md`). **Falta:** o ouvido do Pedro nos sons do 7, um
  celular de verdade, montar só a metade certa ao abrir um jogo salvo (menos um terço da espera), e abrir os capítulos 5, 6 e 7 ao público.
  **A MÃO DO ESCRIVÃO (Pedro, 26/12, à frente de tudo):** ele jogou o final Cumprir e emocionou-se com a música e a cena (**Cumprir aprovado**). Pediu, para todas as vezes em que ele aparece, dedos
  separados e o pulso a virar como o de uma pessoa. **Feito (v433, `DESIGN.md` §307):** a mão nova em todas as cenas, com o verificador `verify_escrivao_mao`.
  **Os finais, pelo Pedro (26/12):** Cumprir é o melhor; Absolver «ótimo»; **Repetir** refeito pelas salas do jogo, «ficou perfeito» (v433, §310). **O secreto, refeito (v436, `docs/cap7/secreto.md`, `DESIGN.md` §315; vídeo mandado ao Pedro):** a ideia dele é o jogador
  arremessar o dado, tudo girar em volta enquanto ele está no ar, o dado cair, trincar e quebrar com o cenário, entrar luz e ver-se o lado de fora. Com os cuidados: quem quebra é o dado das gemas (o companheiro fica inteiro), a Casa
  abre-se em cruz como o desenho do caderno, amanhece lá fora, com o manto do Escrivão dobrado, a chave, a folha e, ao longe, quem espera; saem o Contador, as três portas e a queda no Poço.
  **Os dois portões de FECHAR do capítulo 3 abrem com o NÃO** (v433, `?cap6=1`; `docs/cap6/puzzles.md` §19, `DESIGN.md` §311): a escada de serviço do poço liga o fundo à ponte 5→6. O mapa do caderno já os mostra (o `bake_mapa` da abertura).
  **O CAPÍTULO 7 E OS FINAIS (26/12, atrás de `?cap7=1`):** as cenas dos quatro finais correm até aos créditos (`DESIGN.md` §305), com som e música (`docs/cap7/som.md`). Em feitura: a arte das s1 e s2, a
  parede lisa (s3), a paisagem do Absolver e a espera antes da cena. Depois: a conta dos três capítulos, o mapa e abrir o 5, o 6 e o 7 ao público.
  **ATÉ O FIM SEM PEDIR AUTORIZAÇÃO (Pedro, 26/12; `CLAUDE.md`):** as salas que faltam, os finais e tudo o resto, até o jogo ficar pronto.
  **O CAPÍTULO 7, «O Veredito»:** a planta das 3 salas, por baixo do Poço (`docs/cap7/planta.md`, `planta_cap7.png`, `tools/planta/planta_cap7.py --checar`), e o guião inteiro
  com os quatro finais e os créditos (`docs/cap7/textos.md`). **Em feitura:** as salas (atrás de `?cap7=1`), a escrita na parede, as cenas dos finais.
  **Dificuldade (24/12):** o Pedro vai testar com mais pessoas; olhar primeiro o meio do capítulo 1 (o mais fácil: 1 em 24 a 1 em 126), a s12 do 5 (no limite da régua) e a gema da s13.

## Próximos passos (em ordem)

> **Decisões do Pedro (15/12):** o lançamento é na **Steam, no PC**; o celular fica como está (não quebrar, mas não otimizar). **O jogo vai
> ter suporte a controle (gamepad)**, que entra antes do capítulo 4, para as salas novas já nascerem pensadas para ele. Antes do capítulo 4:
> a revisão de continuidade da história (narrador, `docs/REVISAO_HISTORIA_CAP1-3.md`) e a passada de consistência da interface (cenógrafo).
> **Feito (15/12, `DESIGN.md` §222): o suporte completo a controle.** Jogo, menus, caderno (com cursor e um teclado do controle para as
> anotações), pergunta do dado, lousa-painel, pular a abertura, os ícones dos botões e a vibração leve; seção «Controle» nas configurações.
> Testado com um controle simulado. **Falta:** o Pedro jogar com o controle de verdade.

> **PRIMEIRA COISA NA VOLTA, ANTES DE MEXER NO CAPÍTULO 4 (Pedro, 17/12): refazer TODOS os murais do jogo no estilo do mural do Contador.**
> Os desenhos de parede de hoje (a Cisterna, a primeira gema do capítulo 1, e todos os outros, dos capítulos 1 a 3) estão bem menos
> detalhados que o mural novo da primeira história do Contador (o protótipo `?vitrine=conto`: `src/ui/conto/contoart.ts`, `historia1.ts`) e
> que os desenhos da tela de carregamento: traço de desenho tribal, figuras com detalhe, o mesmo acabamento. O cenógrafo levanta a lista de
> todos os murais e desenhos de parede (sala por sala), refaz um por um nesse padrão sem mudar o que cada um ENSINA ou MOSTRA ao puzzle (o
> enigmista confere os que fazem parte de puzzle) e mostra ao Pedro antes de seguir. Os murais do capítulo 4 em diante já nascem nesse padrão.

> **Estado real em 15/12 (vale mais que os «Falta:» antigos abaixo, que ficaram do dia em que cada sala foi feita):** as 17 salas do
> capítulo 3 estão feitas, com puzzle, arte, textos e sons, atrás de `?cap3=1`; falta o Pedro jogar e aprovar para tirar a chave. As
> pendências que ainda existem de verdade: os sons próprios de algumas salas do meio do capítulo (s6 a s11, o alçapão do atalho, as
> lanternas da s13); ~~a gema do ábaco na s10~~ (feita, com a gema da volta na Biblioteca: o capítulo 3 tem as 3 gemas, §223); e, opcionais (ideias dos agentes, não defeitos), a ondulação da água onde caem as gotas e o
> arco da gruta na s16. Depois disso, a planta do capítulo 4.
**A dificuldade (Pedro, 05 e 06/12: «justo e muito difícil»):** a régua nova está em `docs/DIFICULDADE.md` (`DESIGN.md` §158): a sorte ínfima é lei
(no máximo 1 em 1000 por tentativa; testar à força 5 vezes o pensar, 8 no fim), nenhuma dica de mecânica, o erro reseta a sala. O Pedro aprova a
lista antes de qualquer sala mudar: o motor comum das leis primeiro (as ajudas saem, o reset entra, nos dois capítulos); no cap. 2 ficam só a C7, a
C8 e a s16, o resto sobe ou é refeito (s18 primeiro); no cap. 1, o Tribunal e a Memória primeiro.
**Feito (06/12, 1ª etapa, DESIGN §159): o motor das leis L2 e L3.** A recusa da Casa (`ctx.recusa`, `Room.recomecar`, `Room.estado`): no escuro a
sala inteira volta ao começo, o dado volta à mão, a mensagem «A Casa recusou · Tudo voltou ao lugar.» (**texto provisório: falta o narrador**,
`src/story/recusa.ts`); sem frio. As ajudas de mecânica saíram nas 27 salas de puzzle (as de ordem do Fogo julgam a ordem inteira; as balanças
erradas não pendem; nada pisca, nada conta, nenhuma cópia ao vivo); ficam as de execução. No cap. 2 sempre; **no cap. 1 só com `?duro=1`** (o
publicado não mudou) até o Pedro ver `docs/videos/reset_cap1.mp4` e `reset_cap2.mp4`. Novo `tools/verify_recusa.mjs` (com servidor, no `--tudo`).
**Feito (06/12, DESIGN §163): o fim do capítulo 1 duro, só com `?duro=1`** (pedido do Pedro: «deixar bem difícil mesmo as duas ou três últimas
salas»): **o Claustro** (seis braseiros, um PEQUENO sem número; dois boatos provados e um par que se nega: queima-se uma VERDADE; 1 em 23 040), **a
Memória** (sete braseiros; o quadro mostra no escuro a memória do ÚLTIMO braseiro aceso; ler as sete custa uma recusa; 1 em 5040) e **o Tribunal** (o eco
da lei conta como verdade; a Casa pede o veredito: as frases verdadeiras acesas; uma confirmada só no escuro da recusa; 1 em 15 360). Dados em
`rooms/duro_cap1.json`; verificadores `verify_duro_claustro`, `verify_duro_memoria`, `verify_duro_tribunal`; soluções em `PUZZLES.md` (salas 21, 23 e 24,
«com ?duro=1»); sem a chave, as três são as publicadas (`verify_recusa`). Vídeo: `docs/videos/cap1_fim_duro.mp4`. **Falta:** o Pedro ver e jogar; a
arte (cenógrafo) e as legendas (narrador), se ele aprovar.
**O Pedro decide** (§159, fim): a ordem inteira no cap. 1; a sala inteira (as grades descem) ou só o puzzle; o jogador fica onde está ou volta à
entrada. **Feito (06/12, DESIGN §160): a s18 nova no jogo.** **Feito (06/12, DESIGN §161): o altar do Eco, a linha 2 e o fecho 2→3** (o capítulo 2 tem começo,
meio e fim atrás do `?cap2=1`). **Feito (06/12, DESIGN §165): a s17 refeita pela régua** (a Casa pesa duas vezes; faixa 4). **Feito (06/12, DESIGN §166): a s15 refeita pela régua** (as cordas cruzadas; faixa 3). **Feito (06/12, DESIGN §167): a s10 refeita pela régua** (as frases que pesam; faixa 3). **Feito (06/12, DESIGN §169): a s7 refeita pela régua** (a queda acesa e a queda apagada; faixa 3). **Feito (06/12, DESIGN §170): a s8 refeita pela régua** (passar do ponto e acertar; faixa 3). **Feito (07/12, DESIGN §171): a s1 refeita pela régua** (a grade também pesa; faixa 3). **Feito (07/12, DESIGN §172): a s2 refeita pela régua** (a balança é chão; faixa 3). **Feito (07/12, DESIGN §173): a s5 refeita pela régua** (o ditado; faixa 3). **Feito (07/12, DESIGN §175): a s13 refeita pela régua** (sem «ACENDER DOIS», a 2ª roda: o ponto 1 tem de sair para o dado; faixa 3). **Feito (07/12, DESIGN §176): a s14 subida pela régua** (um 2º funil, pendurado no Q, cinco pequenos e a ordem numa laje da trave: COLOCAR dele tira do Q e põe no R; 1 em 2304; faixa 3). **Feito (07/12, DESIGN §177): a s12 subida pela régua** (dois nomes repetidos e três casas: a Casa cumpre a ordem inteira, casa por casa, e a pedra pega não responde mais; TRÊS, PEQUENO, UM; 1 em 21 952; faixa 3). **Feito (07/12, DESIGN §178 e §178.1): a s3 subida pela régua** (dois pequenos no elevador, parar no meio para alcançar a placa no vão; 1 em ~127 mil; faixa 3) e a arte dela. **Feito (07/12, DESIGN §179): a s9 virou passagem**; o puzzle antigo fica como caminho opcional (Pedro). **As salas do cap. 2 pela régua estão todas feitas.** **Feito (08/12, DESIGN §182): o capítulo 2 publicado** (o `?cap2=1` saiu; o capítulo 1 duro é o padrão; os salvos de antes continuam; a passada do jogo inteiro sem chave está lá). (O `verify_relatorios` foi corrigido no commit 754fe38: o `--tudo` passa inteiro.)
**Feito (08/12, DESIGN §183): o começo mais claro** (aprovado pelo Pedro): o 1º braseiro do Poço respira até o 1º uso (a única exceção da L2), o
caderno caído no Poço (perto da porta, com luz, respirando junto) e a porta do Poço só abre depois dele (o trinco saiu do Vestíbulo); no PC, «Aperte J
para abrir o seu caderno» no meio da tela. Salvos de antes provados. ~~o narrador conferir as duas linhas novas da interface~~ (conferidas, 10/12, §183). **Falta:** o Pedro jogar.
**Depois das salas do cap. 2 (aprovado pelo Pedro, 06/12; ideia de um amigo dele):** **auto-mira** (de perto, a mira gruda no alvo à vista:
braseiro, soquete, frase, botão; nunca em segredo, gema ou o que ainda não se descobriu; o arremesso de longe fica como está onde a distância é
puzzle) e **as lousas como os painéis do The Witness** (tocar a lousa: a câmera desliza para a frente dela, o jogador toca a casa, uma animação
curta do dado acende; Esc sai; o relógio não para nas salas com tempo; o mundo em volta continua à vista: espelho, canaletas, sombra). Motor comum,
as duas faces; o enigmista confere sala por sala antes; no cap. 1 só vira padrão depois que o Pedro vir (capturas e texto, sem vídeo).
**Padrão para todos desde 09/12 (pedido do Pedro; `?painel=0` desliga). Feito (08/12, §184; auditoria `docs/AUTOMIRA_PAINEL.md`, `tools/verify_automira.mjs`):** auto-mira (3,2 m, 6° PC / 9°
celular, pela face, fora segredos e o que se nota) e lousas-painel nas lousas de parede do cap. 1 (não na Casa Escreve nem nas de chão); sem a
chave nada muda. ~~Falta: o Pedro ver e decidir se vira padrão~~ (virou padrão, 09/12, §184).
0. **Desempenho (prioridade do Pedro, 30/11).** Feito (§144): a gema da Cisterna não congela mais (a cena anda pelo relógio, com guarda);
   o carregamento paga as "primeiras vezes" (caderno, gema, materiais, sombras); o caderno aberto mostra o mundo parado e escurecido; o perfil
   do celular (qualidade média, sombras baixas, sem oclusão, resolução dinâmica); as texturas das salas longe saem da placa. **Falta:** o
   trabalho de cada quadro no celular (picos ainda acima de 50 ms; medir com `tools/verify_desempenho.mjs`) e testar no Android do Pedro.
   **As salas voltaram (Pedro, 05/12), em ordem:** a arte da s15 (§142.6), o puzzle da s16 (§143.6), a arte dela (§143.7) e a C8 nova (§156) já estão
   no jogo; o patch de `docs/pausado/` acabou (nada mais ficou lá).
   A arte da C8 (s11) está feita (DESIGN §156.1): a lona velha que não lê como peça, a lingueta que salta na placa travada, o polido como um trecho mais liso.
1. ~~Terminar o capítulo 2~~ (feito): ~~o altar do Eco da s18 (a linha 2) e a passagem 2→3~~ (§161); ~~a arte do altar e o «Agora são três.»~~ (§161.1; §161); ~~as perguntas do dado~~ (a q14, ESPERAR, depois da s16, §181; q11–q14 no jogo); ~~a arte, os textos e os sons das salas refeitas~~ (as seções .1/.2 de §165 a §178; §180). Publicado sem chave desde a §182. Falta só a descida e «TRÊS · As Testemunhas», que esperam a planta do cap. 3.
2. ~~Jogar o capítulo 2 inteiro de ponta a ponta e tirar o `?cap2=1`~~ (feito, §182: a passada automática e a publicação; `?cap2=0` volta ao jogo antigo só para teste). Falta o Pedro jogar e corrigir o que a passada anotou.
3. Capítulo 3: **a planta antes de qualquer sala** (regra acima das outras, `CLAUDE.md`), com os furos da face 5; depois o motor do Eco.
4. Arrumação do código: feita (§145–146): o `scene.ts` caiu de ~7 mil para ~1.510 linhas; os subsistemas estão em `src/scene/engine/`
   (fábricas com o contexto `cx`), inclusive o laço (`frame.ts`), o dado (`diehud.ts`, `die.ts`), o salvamento e a qualidade. Se um dia
   precisar, ainda dá para tirar no mesmo molde o giz, o caderno, o altar, a queima e a cena de acordar.
   Documentação revista (01/12): o `README.md` da raiz, as faces em `PUZZLES.md` e `docs/VISAO_GERAL.md` (no dado: 3 Fogo, 2 Peso, 1 Eco,
   4 Troca, 5 Deslizar, 6 Atravessar; o Ricochete virou Eco) e **um comando só para conferir tudo: `npm run verificar`** (com `-- --tudo`,
   também o build, a colisão e a gema). O `DESIGN.md` fica como diário, sem reorganizar.
**Feito (10/12, DESIGN §185):** o salvo guarda a face do dado na mão (volta com ela, se o jogador a tiver); o tranco de ~10 s depois de recarregar só existe com `?titulo=0` (registrado, sem mudança); `verify_c2_contrapeso` de 8 min 43 s para ~53 s, com a mesma saída.
**Feito (12/12, DESIGN §186): os nomes das salas na voz dela** (aprovados pelo Pedro, `docs/NOMES_SALAS.md`): os caps. 1 e 2 na tela, nos três idiomas (`src/story/roomnames.ts`; as chaves não mudam); os do cap. 3 na planta (`docs/cap3/planta.md`), e entram no jogo com as salas.
**Feito (13/12, DESIGN §191; pedido do Pedro): as passagens sem tela preta.** Os cartões de capítulo viram títulos por cima da imagem (uma faixa macia atrás das letras; somem devagar, pelo relógio do jogo) e a caminhada é a transição: no 1→2 (o publicado) o fecho aparece quando ele olha para trás, para a entrada do Tribunal, a cor passa do quente ao verde aos poucos descendo (as duas paletas em pontilhado) e «DOIS · A Medida» aparece no meio da escada e some; o controle volta no pé, sem corte. No 2→3 sem chave, o fecho e a tela de fim por cima da imagem; **com `?cap3=1`**, a descida «Até a Rocha» (`rooms/c3descida.ts`, a D da planta) até a boca do túnel da s1 em (84,5; 12,5, -26), «TRÊS · As Testemunhas» perto do pé. **Link de teste (não grava nada):** `?cap3=1&ir=rocha` (a Balança Grande resolvida, diante da porta) e `?cap3=1&ir=<sala>` (ex.: `ir=atearocha`, `ir=vertigem`). **Falta:** a legenda da descida (narrador), o som da escada (sonoplasta), o Pedro ver.

**Feito (13/12, DESIGN §192): o motor do ECO e as duas primeiras salas do cap. 3, só com `?cap3=1`.** O eco nasce quando o jogador recolhe o dado
parado com a face DE NOVO na mão (numa sala do cap. 3): uma cópia de pontos de luz que continua fazendo o que o dado fazia (o Peso pesa, o Fogo mantém
o braseiro de vigília aceso); um por vez no mundo; vai junto com a recusa (`engine/eco.ts`, `verify_eco`). **s1 Vertigem** (PUZZLES.md Sala 45,
`verify_c3_vertigem`): a boca da fenda, a ponte levadiça e a porta de duas metades; o eco segura a placa que fica para trás; faixa 2. **s2 Temos
Visita** (Sala 46, `verify_c3_visita`): a porta de pedra, a seteira e a luz que acende a porta de saída; o eco refeito DE FORA mantém o fogo e fecha a
porta de pedra; o julgamento é o Peso em J; faixa 2. A planta no jogo: `src/scene/planta_cap3.json` (por `planta_cap3.py`, com a altura do chão). Colisão
das duas sem buraco. Link: `?cap3=1&ir=vertigem`, `?cap3=1&ir=temosvisita`. **Falta:** a arte das duas e da fenda (cenógrafo), as legendas, a frase
da porta da s2 e a folha (narrador), os sons do eco (sonoplasta), o Pedro jogar; depois, s3 e s4.

**Feito (13/12, DESIGN §195): a s3 «Sem Resposta» e a s4 «Domingo», só com `?cap3=1`** (as primeiras do cap. 3 na faixa 3). **s3** (PUZZLES.md Sala
47, `verify_c3_semresposta`): o salão escuro do tabuleiro; as testemunhas (ecos mudos) só aparecem na luz dos braseiros (as do meio, com dois: o
dado e o eco) e cada uma bate quantas lajes travadas VÊ na linha dela, até a coluna; o Peso em J julga se todas dizem a verdade; o achado de VER, e a
pergunta q15 depois. **s4** (Sala 48, `verify_c3_domingo`): os quatro sinos e a partitura; a sala devolve a nota anterior, e o eco do Peso numa
placa prende o sino; o Peso em J julga as últimas dez notas. Colisão das duas sem buraco. Links: `?cap3=1&ir=semresposta`, `?cap3=1&ir=domingo`.
**Falta:** os sinos e a lingueta (sonoplasta), o Pedro andar nelas. As legendas, os pensamentos e a folha p29 (narrador) já estão (`DESIGN.md` §196). **A arte das duas e o corredor da torre até a Varanda** (cenógrafo) também (`DESIGN.md` §197): o tribunal escuro (a luz dos braseiros do tamanho da que mostra as testemunhas, a lingueta que salta, as lajes velhas, as colunas e os bancos) e a torre (o bronze com pátina, os cabeçotes, as lanternas, a pega das cordas, o quadro do toque, o alçapão, o quinto sino com a boca para o canto); o corredor vai da obra para a rocha e do quente para o frio.

**Feito (13/12, DESIGN §194): a s5 «A Varanda», o 1º respiro do cap. 3, só com `?cap3=1`** (`rooms/c3varanda.ts`; link `?cap3=1&ir=avaranda`). A
galeria longa à beira da fenda (arcos de reforço, abóbada de rocha, arcada com balaustrada, bancos virados para o vão); do outro lado, num nicho,
o Escrivão escreve dois grupos de cinco à luz de um lampião e a parede de cá repete cada risco, atrasado, em pontos de eco; depois ele vai. O furo
da face 5 (noroeste). A fenda, as janelas de lá e o poço são provisórios e saem sozinhos quando as salas vizinhas entrarem na planta; a saída
para a ponte fica tampada até a s6. Colisão sem buraco. **Falta:** a legenda (a provisória) e um pensamento no banco (narrador), o giz e o eco
dele no som (sonoplasta), o Pedro andar nela.

**Feito (13/12, DESIGN §198): a ponte 5→6, só com `?cap3=1`** (`rooms/c3ponte.ts`, vestida pela Varanda; link `?cap3=1&ir=avaranda`, a porta no fundo
da galeria). Da porta da Varanda, a ponte de cantaria de um arco só atravessa a boca do poço, com a coluna de luz do furo caindo ao lado e 18 m de
escuro embaixo; na frente, a lanterna do portal de lá; à esquerda, as arcadas da Varanda pela fenda. Tem o vão remendado com grade (de onde se olha
para baixo), o portão da escada de serviço fechado e o túnel de rocha até a entrada da s6. O motor ganhou `bare` no corredor vestido (só o caminho;
a sala faz tudo). **Sem a s6:** a ponte se anda inteira, e um entulho tampa o fim do túnel. **Com a s6** (que entrou na planta durante o trabalho), o corredor do
motor cai em cima da ponte e o entulho sai sozinho: conferido andando da Varanda até dentro da s6. O poço, o fundo e a coluna são provisórios até
a s14. Colisão sem buraco (também na ponte). **Falta:** o som da ponte (sonoplasta) e o Pedro andar nela.

**Feito (13/12, DESIGN §201): a s6 «Do Lado de Lá» e a s7 «Arrepio», só com `?cap3=1`** (`rooms/c3ladodela.ts`, `rooms/c3arrepio.ts`; PUZZLES.md
Salas 50 e 51; `verify_c3_ladodela`, `verify_c3_arrepio`). **s6** (só língua, sem o dado; faixa 3): dez testemunhas com frases talhadas sobre quem
acendeu os braseiros do outro lado de um muro com janelas; apagar a lamparina de quem mente e tentar abrir a laje (a fuligem pelas janelas; EU VER
pela linha do banco; duas frases iguais, verdades diferentes); o achado de ALGUÉM/NINGUÉM e a pergunta q16. **s7** (a conversa com o eco; faixa 4):
a casa de pontos (o giz escreve o glifo inteiro, `scene/gizPontos.js`); o eco lê só os pontos e responde os da palavra seguinte da frase dele; a
porta pede «EU VER QUATRO PEDRA CONFIRMADO» com as linhas e a moldura. A ligação com a ponte 5→6 funciona (a pé). Links: `?cap3=1&ir=doladodela`,
`?cap3=1&ir=arrepio`. Os textos (legendas, a folha p30, os pensamentos) já estão (DESIGN §203). **Falta:** a arte das duas (cenógrafo), os sons
(sonoplasta), o Pedro andar nelas.

**Feito (13/12, DESIGN §199): a s8 «Ninguém em Casa», a porta-puzzle, só com `?cap3=1`** (`rooms/c3ninguem.ts`; PUZZLES.md Sala 52;
`verify_c3_ninguem`; link `?cap3=1&ir=ninguememcasa`). Um painel de ligar pontos na porta de uma casa (5 × 5 casas, como no The Witness: «Tocar a
porta», a lousa-painel com toque próprio); as regras estão nos ecos dos vizinhos, que traçam e abrem os armários deles (o número = os lados que a
linha percorre; o nome de uma coisa = quantas há DENTRO), e nas janelas da casa (contar o que há dentro). Dentro não há dado, e com DADO = 0 a
porta não tem linha: o jogador põe o dado e o ECO dele lá dentro (DOIS). Nota 13 (faixa 4 pela conta), 1 em ~1,7 milhão. Colisão sem buraco
(como se encontra e resolvida). A legenda, o pensamento e a dica própria do painel («Clique num cravo») já estão (DESIGN §203). **Falta:** a
arte da casa, dos armários e dos ecos (cenógrafo), os sons (sonoplasta), o Pedro andar nela.

**Feito (13/12, DESIGN §204): a s9 «Pela Metade», só com `?cap3=1`** (`rooms/c3pelametade.ts`; PUZZLES.md Sala 53; `verify_c3_pelametade`; link
`?cap3=1&ir=pelametade`). A ponte existe até o pilar do meio; a laje do vão sobe com o Peso em R até o alto e não para no nível; a língua sai do
pilar com Q, lá no norte da galeria. O eco não se mexe: refeito na língua, ele desfaz o de Q, a língua recolhe e ele fica NO AR; a laje que sobe
encosta nele: a ponte inteira. Cair no vão é a recusa. Nota 13 (faixa 4 pela conta), 1 em ~518 mil. A gema `c9` (a constelação da fenda): luzes
em furinhos apontados para o meio da laje, só dali VER (norte) e DE NOVO (sul), escritos a giz nas casas do nicho oeste. Colisão sem buraco.
**Feito depois:** a arte e a legenda (§204). Faltam os sons próprios (sonoplasta).

**Feito (13/12, DESIGN §206): a s10 «Fique à Vontade», o 2º respiro do cap. 3, só com `?cap3=1`** (`rooms/c3fiqueavontade.ts`; link
`?cap3=1&ir=fiqueavontade`; cenógrafo). A contadoria: o patamar e a escada virada para a parede do **Contador** (o da vitrine, agora peça:
`makeContadorVivo`), que conta os passos do jogador na base 6 e, parado na parede, diz o número; na chegada diz o dele, `n1 n0 n0 n0`, contente.
A torre da escada de serviço sobe 16,8 m até o alçapão do poço do contrapeso (o atalho; fechado até mexer na `c2elevador.ts`, §206). O ábaco no
canto é o gancho da gema. Colisão sem buraco. **Falta:** a gema do ábaco (enigmista), a legenda (narrador), o giz no
som (sonoplasta), o Pedro andar nela.

**Feito (14/12, DESIGN §209): o atalho da s10 até a Biblioteca ligado** (cenógrafo; só com `?cap3=1`, o cap. 2 publicado igual): o alçapão no fundo
do poço do contrapeso, aberto por baixo (o marco `alcapao`), os degraus de mão na torre e num nicho do poço até o corredor, e a ligação vertical
no motor (`links` com `vertical`, `faixaY`, `ritmo`). Puzzle do contrapeso intocado. **Falta:** o aviso e os sons (narrador, sonoplasta), o Pedro andar.

**Feito (15/12, DESIGN §223): as duas gemas que faltavam no capítulo 3 (enigmista); agora são 3 de 3** (`c9`, `abaco`, `volta`). **O ábaco do
Contador** (s10, `abaco`; PUZZLES.md Sala 54.1; `verify_c3_abaco`): ele conta a partir do ábaco e só fica contente CONTANDO; 555 no ábaco e um passo,
e ele conta até o número dele, 1000 (faixa 3; 1 em 1.322). **A mesa de luz** (a gema da volta, na Ala das Pedras da Biblioteca, só depois do Eco;
`volta`; PUZZLES.md Sala 11.1; `verify_bib_volta`): a cruz de MAIS furada numa cama de brasas, as covas de MENOS no chão; o eco do Peso numa ponta
da cruz, o dado de Fogo na outra (faixa 3; 1 em 1.058). Antes do Eco a Biblioteca é a de sempre. Colisão sem buraco (s10; Biblioteca sem e com o Eco).
**Falta:** a arte das duas (cenógrafo), os sons das contas e da mesa (sonoplasta), o Pedro jogar.

**Feito (14/12, DESIGN §212): a s12 «Cinzas», o eco do passado, só com `?cap3=1`** (`rooms/c3cinzas.ts`; PUZZLES.md Sala 56; `verify_c3_cinzas`;
link `?cap3=1&ir=cinzas`). Uma condenada antiga, em pontos de luz, repete a ronda dela (B, o lampião de madeira, C, A, E, C, a porta); o lampião
queimou (a cinza no chão). A Casa só conta o que VÊ: risca na porta o braseiro que acende com ela já iluminada, e só C e E a iluminam (o alpendre).
A porta pede o que a Casa viu dela (C, A, E, C): E aceso no escuro primeiro, o eco nele, e o eco passa para C e volta. A 1ª mentira do dado
(«eu ver voce acender conf» / «Ele não estava lá.»). Faixa 3, 1 em 9331; colisão sem buraco; o portão da s11 abre para ela. **Falta:** a arte
(cenógrafo), a legenda e a frase da porta (narrador), os sons (sonoplasta), a q17 MENTIRA no corredor 12→13, o Pedro andar nela.

**Feito (14/12, DESIGN §213): a s13 «No Fundo», os ecos que contam e o que mente, só com `?cap3=1`** (`rooms/c3nofundo.ts`; PUZZLES.md Sala 57;
`verify_c3_nofundo`; link `?cap3=1&ir=nofundo`). Uma parede de nove nichos tampados (a casa de pontos em grande) e três ecos: cada um lê os PONTOS
do que se escreve e responde quantas pedras há nos nichos desses pontos; o do meio conta a parede espelhada, e só se trai nas palavras que separam a
esquerda da direita (PENA, DIZER), cruzando as respostas. As oito tampas pedem a conta. Faixa 4, sem o dado; colisão sem buraco; o corredor da s12
chega nela. **Falta:** a arte (cenógrafo), a legenda e a folha em segredo `p32` (narrador), os sons (sonoplasta), o Pedro andar nas duas (s12 e s13).

**Feito (14/12, DESIGN §214): a s14 «Sempre Embaixo da Luz», o 3º respiro do cap. 3, só com `?cap3=1`** (`rooms/c3sempreembaixo.ts`; link
`?cap3=1&ir=sempreembaixo`; cenógrafo). O fundo do poço do eco: o tambor de cantaria, a rocha até o teto e a coluna de luz do furo do meio da face 5;
a entrada e a saída a -44, com escadas até o chão (-46); o banco de frente para a luz com a folha `p33` (provisória); a voz do Escrivão em eco
(`voce ler perg`) e ele atravessando a ponte lá em cima, em contraluz; a escada de serviço até a ponte (a grade fechada: o atalho fica para
depois). Colisão sem buraco. **Falta:** o texto da folha e a legenda (narrador), a voz em eco e os passos dele (sonoplasta), ligar o atalho, o Pedro andar nela.

**Feito (14/12, DESIGN §216): a s15 «Sozinha», a máquina de espelhos (a ideia 1 do Pedro), só com `?cap3=1`** (`rooms/c3sozinha.ts`; PUZZLES.md
Sala 59; `verify_c3_sozinha`; link `?cap3=1&ir=sozinha`). A luz do furo (o canto sudeste da face 5) cai no receptor; oito pilares de espelho numa grade
e o console MAIS, MENOS, ABRIR: o console gira tudo o que está em pé, o Peso no telhado afunda o pilar (não gira; a luz passa por cima), o dado
no telhado barra a luz e o eco não; ABRIR: a Casa só abre o céu para a luz que chega ao disco. Faixa 4, 1 em ~37 mil; colisão sem buraco.
**Feito depois (14–15/12):** a arte, a legenda, o pensamento e os sons (§216). Falta só o Pedro andar nela.

**Feito (14/12, DESIGN §217): a s17 «Todos Contra Mim», o fim do capítulo 3, só com `?cap3=1`** (`rooms/c3todoscontramim.ts`; PUZZLES.md Sala 61;
`verify_c3_todoscontramim`; link `?cap3=1&ir=todoscontramim`). O tribunal dos ecos: sete testemunhas em cadeiras que giram com o Peso na placa;
cada uma ergue a chama quando VÊ ACONTECER o que olha (o braseiro pegar fogo: viu; outra testemunha erguer: repetiu, o boato); a porta pede
«TODOS VER VOCÊ ACENDER BRASEIRO ▢» com o nome a giz. O eco segura a cadeira e o dado acende de novo, cinco vezes, na ordem de quem olha quem
(C, F, B, A, G; o braseiro QUATRO). Faixa 4 (nota 14), 1 em ~47,8 milhões ao acaso. Depois, **o altar da Troca** (o altar do Eco com opções:
a linha 3 a giz, o EM VEZ DE no nicho, os pares CONFIRMADO · VERDADE e BOATO · MENTIRA; o marco `troca`, a face 4) e **o fecho do capítulo 3**
(a porta oeste: «TRÊS · As Testemunhas» com a linha 3 por cima da imagem e a tela de fim; o capítulo 4 ainda não existe). **Falta:** a arte
(cenógrafo: o tribunal, a cadeira do juiz, os fios do olhar, o corredor oeste), a legenda, a frase da porta e um pensamento no altar (narrador),
os sons das cadeiras, das chamas e do boato (sonoplasta), o Pedro andar nela.

**Feito (14/12, DESIGN §215): a s16 «Encharcada», a cisterna, só com `?cap3=1`** (`rooms/c3encharcada.ts`; PUZZLES.md Sala 60;
`verify_c3_encharcada`; a água em `scene/encharcadaAgua.js`; link `?cap3=1&ir=encharcada`). Três bacias (4, 0, 2 marcas); as comportas IGUAL só se
abrem à luz do braseiro delas, no fundo das bacias; o fogo do dado se afoga (e por isso mede), o do eco não (arde debaixo da água); o ralo de Peso leva
a água que não volta; o Peso em J julga as três boias (2, 2, 1). Plano único de 9 ações; faixa 4 (nota 13). O segredo do LANÇAR: com A baixa, a
escada desce à gruta, onde o eco de um Contável lança um dado no pocinho e LANÇAR acende; a folha `p34`. Colisão sem buraco (também com a gruta).
**Feito depois (14–15/12):** a arte, a legenda, a folha `p34` e os sons (§215). Falta só o Pedro andar nela.

**Feito (13/12, DESIGN §202): a arte das s6, s7 e s8 do cap. 3, o começo e o fim do painel de cravos e o andar dos ecos** (cenógrafo): as três no
azul frio do capítulo (as tochas de decoração saíram); s6 com as lajes claras e a fuligem que lê pelas janelas e as lamparinas que se apagam com
fumaça; s7 com as casas de pontos talhadas, a resposta que se junta e desmancha em pó e as quatro pedras em seixos claros; s8 com a casa rebocada
e acesa por dentro (o que se conta lê contra o reboco), o disco do começo e o dente do fim nos painéis; os ecos que andam pisam o chão (`ecoWalker`).
Puzzles e blocos `SALA` iguais; as três soluções aceitas no navegador. **Falta:** o enigmista conferir a leitura (§202, «Riscos») e o Pedro andar.

**Feito (13/12, DESIGN §207): a arte das s9 «Pela Metade» e s11 «Pendurada» do cap. 3** (cenógrafo): as duas no frio do capítulo (as tochas
saíram; o quente são as lanternas que contam). s9: a máquina que se lê (a grua de R, o tambor e as correntes que correm), a laje como a metade de lá
da ponte, a língua que lê como barra de ferro, o vazio (o pilar até o fundo, as mísulas da galeria, o arco caído, a névoa em dois andares, as gotas)
e a constelação que respira (nenhuma luz tapada). s11: «lá embaixo, umas luzes» (lanternas no fundo), a gaiola pendurada pelo olhal, o PEQUENO e as
pedras GRANDE na pedra clara do cap. 2, o painel com a tecla afundada que escurece, a roda, o nicho A de quem esperava e a fresta que mostra a
folha. `SALA` iguais; as duas soluções aceitas no navegador; colisão sem buraco; s11 de 215 para 166 chamadas. **Falta:** o enigmista conferir a
leitura e a janela da bandeja (§207, «Riscos»), os sons (sonoplasta), o Pedro andar.

**Quem joga hoje é só o Pedro (03/12):** o que vale é o que o Pedro sente jogando.

## Agora (22/12, depois de a máquina reiniciar e apagar o que não tinha sido enviado)

1. **A mira do capítulo 4:** publicada (v389 e v391; `DESIGN.md` §277), com a contagem de antes e depois das oito salas da Troca (`docs/AUTOMIRA_PAINEL.md` §8). Não medido: as faces 2 e 3, e o celular.
2. **O tema do Escrivão e os sons do Museu, da obra, do Contador, da trilha e do portão:** aprovados pelo Pedro e publicados (v390; §276). Falta ouvir a cena do giz com o tema.
3. **O Escrivão novo, com a roupa de tecido:** aprovado pelo Pedro no vídeo; o tremor da capa ao sentar e ao se debruçar, que ele apontou, consertado (`scribePano.ts`; `verify_escrivao_pano.mjs` mede 13 poses paradas) e publicado (v396). Medir num celular de verdade: o pano custa 2 a 2,5 ms por quadro no PC de teste.
4. **A arte das salas 15 a 17:** aprovada pelo Pedro nas fotos e publicada (v392; `docs/cap4/arte.md`). Os sons delas (água, gotas, correntes, panos, fonte): aprovados pelo Pedro e publicados (v393; `docs/cap4/som.md`).
5. **Os objetos** (`docs/props_salas.md`; doze salas em quatro grupos): todos aprovados pelo Pedro nas fotos e publicados: 1 (Na Fila, Atrás das Grades, Os Banhos Secos; v394),
   2 (O Moinho, Onde Dormi, O Caracol; v395), 3 (Vertigem, Temos Visita, Sem Resposta; v397) e 4 (Cinzas, Todos Contra Mim, Arco do Triunfo; v398).
   Os sons raros dos grupos 2, 3 e 4 (`src/scene/sonsObjetos.ts`) aprovados pelo Pedro na faixa e publicados (v399). Sem Resposta não leva som, de propósito.

O trabalho em andamento fica em `rascunho/` (cópia automática: `tools/salva_rascunho.sh`).

## Ordem pedida pelo Pedro (22/12)

1. Publicar a luz, as velas e a água (`DESIGN.md` §268). 2. **O prólogo:** a mão que joga o dado, nas duas vezes, com o mesmo traço do corpo e menor que a cabeça. 3. **Voltar às salas do
capítulo 4**, uma por uma, da 11 até a 17 (o fim do capítulo), «da melhor forma possível».

## Ideias e pendências guardadas (não esquecer, não agora)

- **AS TEXTURAS DO JOGO INTEIRO (FEITO em 22/12; `DESIGN.md` §266):** relevo de verdade, pedra, madeira, ferro, portas, lousas e placas nos capítulos 1 a 4, antes das salas 11 e 12
  do capítulo 4. **2ª rodada (§267):** o relevo na sombra, o brilho do ferro e da pedra molhada, terra e cascalho no pé das paredes (`tools/bake_pe.mjs`, rodar a
  cada sala nova). **3ª rodada (§268):** a luz das salas dos capítulos 3 e 4, as velas e os brotos de cristal (`velas.ts`: sala nova escura entra na lista `QUANTAS`), a água transparente com
  fundo, reflexo e espuma de verdade. **Falta:** medir num PC com placa de vídeo e num celular de verdade (a fundura se desliga na qualidade baixa).
- **O PRÓLOGO É UM FILME A GIZ (FEITO em 22/12; `DESIGN.md` §261, `docs/PROLOGO_MURAL.md`):** tela cheia, 30 planos (~2 min 30 com a parede; a 2ª rodada, §262: a estrela contínua, a onda, as nuvens e o tempo que passa; a 3ª, §263: corpos de gente, a mão em 3D, o sino, o buraco na Casa, o corpo num bloco só; §264: a chuva e o rosto; a 4ª, §265: o rosto e a mão com volume), balões de
  glifos alinhados, o dado de perto, o golpe na Casa, a mão que para (o Juiz, sem nome), a música em oito atos. **Falta:** o Pedro ver e ouvir; medir
  num celular de verdade (o pedido dele: isso depois). As histórias do Contador nesse mesmo estilo: feitas (23/12, acima).
- **ANIMAÇÃO DE VERDADE (Pedro, 21/12; para depois):** o Pedro quer ver uma animação do jogo que não seja gravação de jogo. Dois caminhos
  conversados: (1) um curta em pixel art desenhado quadro a quadro por código, no estilo do jogo (paleta, glifos, Escrivão, dado, Casa), com a
  música e os sons; teste sugerido: 15 a 20 s da noite da estrela (HISTORIA B12); (2) geradores de vídeo com IA grátis (CapCut/Dreamina, Google
  AI Studio Veo, Luma, Magic Hour), com o prompt da estrela que já foi passado; clipes curtos, estilo inconsistente, conferir uso comercial.

- **A LEVA DE ANTES DO CAPÍTULO 4 (Pedro, 19/12: «pode fazer tudo que está marcado como para agora e antes do capítulo 4, junto com a grade»),
  nesta ordem:** (1) a câmera lenta em PC fraco (o tempo do jogo desacelerava abaixo de 20 quadros por segundo: `engine/frame.ts`, o `dt`
  preso em 0,05); (2) as pequenas: o jogador reage por pensamento nas cenas do Escrivão dos caps. 1 a 3, o achado de FAZER no cap. 2, os sons
  que faltam no cap. 3; (3) a grade no chão do Poço (já, como pista plantada desde o 1º minuto; a tela inicial fica com ela e depois se vê se
  o enquadramento muda); (4) os murais refeitos no estilo do Contador, junto com a passada de LEGIBILIDADE dos objetos que ensinam palavra
  (o Museu dos Nomes foi o primeiro, `DESIGN.md` §228: «dá para saber o que é só de olhar?»); (5) o prólogo em mural e a seção Conversas no
  caderno; (6) o motor das duas metades; (7) a planta do capítulo 4.
  **Andamento (19/12):** FEITOS: (1) a câmera lenta (`DESIGN.md` §231: a 5 quadros por segundo o jogo andava a um quarto da velocidade, agora
  anda na velocidade certa); (2) os seis pensamentos nas cenas do Escrivão (`docs/PENSAMENTOS_CAP1-3.md`: «Era comigo.», «O de lá de cima.»,
  «Sabia que eu vinha.», «Não gosta que cheguem perto.», «Sempre um passo na frente.», «Não esperou.»), a pergunta do dado de FAZER (q27,
  depois da Lousa de Giz), a anotação dela («dizer com a mão?») e os sons que faltavam no capítulo 3 (§230); a seção CONVERSAS do caderno
  (§232). O achado de FAZER saiu do capítulo 4 e veio para o 2 (o relevo no alto do elevador, s9): na praça da cidade o lema vira eco. TAMBÉM FEITOS (19/12, à noite): a grade no chão do Poço, os murais dos capítulos 1 e 2 no traço do Contador (o capítulo 3 não tem mural de
  figura), a passada de legibilidade (as pegadas do VOCÊ, CASA e SALA, os livros de «Ninguém em Casa») e o relevo de FAZER (§229); e O PRÓLOGO
  EM MURAL (§233; `docs/PROLOGO_MURAL.md`: «o céu lido · a luz · o boato · a queda», ~40 s, antes da abertura, com pular; no caderno, o
  capítulo ZERO das Conversas, «Antes da Luz»). O MOTOR DAS DUAS METADES está feito até onde não depende da planta (`DESIGN.md` §234: as salas-fantasma, a troca em passos, o salvamento
  com a metade, o verificador; na troca a placa de vídeo solta 13 276 → 34 geometrias). A PLANTA DO CAPÍTULO 4 foi APROVADA pelo Pedro em 20/12 (`docs/cap4/planta.md`, «APROVADA»: 17 salas, a cidade grande com furo na praça,
  a porta nova da Biblioteca para o elevador, a história da estrela no capítulo 5). FALTAM, agora com a planta: a VIAGEM (a
  cabine, a névoa, a parada no meio, o som), os dois cruzamentos, o mapa do caderno com as duas metades; e as SALAS do capítulo 4. FEITO em
  20/12 o SOM DA VIAGEM (sonoplasta, §239.1): a grade, o tranco, a máquina lá em cima no passo da cabine, a parada com a máquina forçando, a
  chegada, e a passagem Casa → água → caverna pela altura (6 arquivos CC0, 225 KB; a música volta 10 s depois da chegada). FEITA em 20/12 a ARTE DA VIAGEM e a LUZ DO CAPÍTULO 4 (cenógrafo, §239.2): a cabine de
  ferro com a lanterna (a última luz quente) e a grade com contrapesos; a parede do poço como rolo, Casa → rocha com a água e a 1ª janela →
  templo com o líquen, o portal (coluna, verga, arco de descarga partido com a 2ª janela para a caverna); a paleta do capítulo 4 registrada
  (`palettes.ts`) e a regra de luz do 4 em diante (`DIRECAO_DE_ARTE.md` §4.2b). Do prólogo: FEITOS em 20/12 os braseiros a giz com fogo de verdade, a chegada «como um isqueiro», a chama que respira, o FIM
  COM O VENTO (substitui o «só o círculo fica»: o vento só apaga o fogo, 1,5 s de preto, ele acorda) e a legenda legível (§233); e o SOM
  (20/12, sonoplasta, §238): a música própria do prólogo, «Antes da Luz» (o tema do jogo contado uma vez por quadro, em Ré menor, por eventos),
  o isqueiro, o giz que segue a ponta, o crepitar dos braseiros, o vento e o fogo apagando; o poço e a música do jogo só entram depois dele. Aviso do narrador para a 3ª história do Contador: a estrela NÃO incendeia a Casa (só o clarão),
  senão contradiz o prólogo.
  A conferir com o enigmista quando ele passar pelo capítulo 3: o toque de giz do Contador a cada passo contado (s10; ajuda a contar, uma
  linha em `setHead`); e, do som novo, o dado não comemora mais a cada cravo, conta ou tecla (não era passo certo).
- **O PRÓLOGO EM MURAL e OS MURAIS DOS FINAIS (Pedro gostou, 18/12):** um prólogo curto (30 a 45 s), mudo, só em glifos, no sistema de desenho
  do Contador, antes do poço: ninguém lê no começo; revisto no caderno depois de aprender a língua, o jogador vê que o jogo contou tudo desde
  o 1º minuto; antecipa imagens que o Contador desenha inteiras depois; pode ser pulado. E, depois do Juiz, uma sequência de mural para cada
  final (os três da gramática, o secreto) e o epílogo das 21 gemas, com os créditos por cima do último (fazer com o capítulo 7).
- **O SITE DE UMA PÁGINA e O DISCORD OFICIAL (conversa de 17/12):** os dois no dia em que a página da Steam abrir, apontando para a lista de
  desejos. O site: logo, trailer, 4 ou 5 imagens, um parágrafo sem spoiler, os botões e o KIT DE IMPRENSA; domínio próprio, no Vercel, nunca
  no endereço do GitHub Pages (que leva ao repositório). O Discord: #anúncios, #geral, #bugs, #spoilers por capítulo, #capturas.
- **PERGUNTAR AOS TESTADORES (no beta):** «do que o personagem foi acusado?» (a sentença está abstrata na dose certa? se ninguém chegar perto
  de «pôr fogo na Casa», uma âncora pequena: um pensamento no Tribunal) e «qual sala foi difícil demais?».
- **O SOM DAS HISTÓRIAS DO CONTADOR:** o giz riscando, a música, o sino; o sonoplasta entra antes de elas irem para o jogo (cap. 4).

- **O PLANO CONCRETO DA STEAM (28/12): `docs/STEAM.md`** (o que a página pede, o que já existe, as datas da Valve, quem faz o quê).
- **ANTES DO LANÇAMENTO NA STEAM (Pedro, 17/12; fazer com o jogo completo, nesta ordem):**
  1. **O save em arquivo** (no computador, fora do navegador) e o **Steam Cloud**; o instalável com o **Electron** (Windows e Linux/Steam Deck).
  2. **A bateria de testes interna, massiva** (a exceção pedida pelo Pedro à regra de «nada de passadas inteiras»): jogar o jogo inteiro várias
     vezes por automação, de ponta a ponta e fora da ordem; abrir, salvar, fechar no meio e continuar em todas as salas; trocar de capítulo, de
     espaço, de idioma e de qualidade no meio; horas seguidas ligado, medindo se a memória cresce (vazamento); controle, teclado e mouse; tela
     cheia, janela e resoluções diferentes; desligar a rede. (Desde a v452 nada chega sozinho pela internet: quem testa conta o que viu.) O que mais gera avaliação negativa é
     travar, fechar sozinho, perder o save e não abrir; isso tem prioridade sobre qualquer coisa nova.
  3. **O teste de desempenho da comunidade:** o `?bench=1`, com a pessoa colando o resultado na conversa (nada é enviado);
     o link vai para o Discord; daí saem os **requisitos mínimos e recomendados** da página (o mínimo medido num notebook com vídeo integrado).
     Uma rodada antes (capítulos 1 a 3) para achar cedo as salas pesadas.
  4. **Um beta fechado** com jogadores de fora (as chaves de teste da Steam), antes de abrir as vendas.
  5. A página da Steam (capas nos tamanhos pedidos, 5+ capturas, o trailer novo dirigido: o roteiro plano a plano, o Pedro grava jogando com o
     OBS e o controle, a montagem por aqui; mudo também, com frases curtas nos três idiomas), as **conquistas** (39, aprovadas pelo Pedro em 27/12 e já ligadas no jogo: `docs/CONQUISTAS.md`,
     `DESIGN.md` §319; os 39 ícones em `loja/conquistas/`; falta a ligação com a Steam, na versão instalável) e a lista de desejos
     aberta bem antes do lançamento.
- **A CIDADE DOS ECOS, a direção de arte (Pedro aprovou, 16/12; fazer na planta do cap. 4):** a cidade é feita da PRÓPRIA CASA (os condenados
  que ficaram moram nela, adaptando nichos, arcadas, panos, mesas e braseiros; mesma pedra e luz do resto do jogo). Uma cidade NAS PAREDES: um
  salão enorme e alto, fachadas talhadas na rocha em 3 ou 4 andares de terraços com escadas e pontes (Petra, Capadócia, Mesa Verde), 3 ou 4
  peças de fachada repetidas com variação, a maioria escura por dentro, poucas janelas acesas (luz pintada, não luz real). Embaixo, a praça: o
  sino, a parede das histórias do Contador e a mesa de lance vazia sob um furo de luz alto e estreito. 8 a 12 ecos à vista, cada um no último
  dia dele. O elevador (a gaiola de ferro) num canto; os portões dos caps. 5 e 6 nos terraços altos. Antes da planta: uma sala de estilo
  (`?vitrine=cidade`) para o Pedro ver e para medir o celular.
- **A ÁGUA (Pedro, 16/12; não feita ainda):** hoje há água parada (cisterna, poças, chão encharcado, escorridos, gotas) e a água que sobe e desce
  da s16 «Encharcada». FALTA: pisar na água (o passo que espirra, o som e o anel na superfície) e água CORRENTE (um córrego/canal). Proposta: o
  canal que atravessa a cidade dos ecos (os carregadores de água entre os ecos) e os passos na água onde houver poça.
  - [x] **a SALA DE TESTE da água** (20/12, `?vitrine=agua`, DESIGN §237): cachoeira, rio, canal com reflexo (de verdade no PC alto, a sonda
    no resto), poça que se pisa (anel e respingo, o gancho `Room.onStep`), gotas do teto; o KIT `src/scene/agua.ts` para o capítulo 4.
    **APROVADA pelo Pedro (20/12): «ficou muito bom… o jogo ainda é pixel art»** (a cachoeira v3 em jorros desiguais, o canal que acelera e
    encrespa na quina). Os 4 tons da água entram na paleta do cap. 4 (recomendação do cenógrafo). FICA PARA O FIM (acabamento, Pedro): mais
    REFLEXO na água SÓ NO PC (o rio, as poças e o que estiver perto da água; o celular fica com a sonda barata). A decidir com a s5: da ponte
    larga não se vê o rio (recomendação: a garganta continuar além da sala, só como vista, sem mudar a planta).
- **O CAMINHO DA ÁGUA no capítulo 4 (Pedro aprovou, 16/12; entra na planta do cap. 4):** a água tem origem e destino. (1) A chuva dos furos se
  infiltra na rocha (no cap. 2 já é a poça sob o furo); (2) num ABISMO, ela sai por uma fenda alta e cai: a sala de passagem cinematográfica,
  o jogador atravessa uma PONTE com a cachoeira de um lado e o rio embaixo, a névoa subindo e um feixe de furo atravessando o vapor; (3) o rio
  vira o CANAL da cidade dos ecos (a cidade nasceu junto da água; ecos carregando água); (4) depois da cidade, a água desce para o escuro, rumo
  ao cap. 5 (o som da queda lá embaixo diz quanto falta). O som guia: ouve-se a cachoeira antes de vê-la. No motor: planos com a textura
  correndo, poucas partículas de névoa, som em laço; cuidado com camadas transparentes no celular.
- **AS RUÍNAS DO TEMPLO ANTIGO (Pedro aprovou, 16/12; entra na planta do cap. 4):** quanto mais fundo, mais ANTIGO: no cap. 4 a caverna engoliu
  o templo antigo dos Contáveis (onde se lançava antes de a Casa crescer por cima). Colunatas e arcos enormes (blocos maiores e mais gastos que
  o resto do jogo), paredes com pedras faltando quebradas em DEGRAUS (o pixel art), colunas meio enterradas na rocha, escadaria que acaba na
  pedra, abóbadas desabadas com entulho e a luz de um furo pelo teto aberto, relevos gastos (o lugar dos murais no nível da tela de carregamento).
  Junta com o resto: a cachoeira cai por cima de uma parede quebrada; a ponte pode ser uma coluna tombada sobre o abismo; a cidade dos ecos mora
  nas ruínas (panos e mesas nas arcadas). No jogo: um buraco na parede mostra outra sala, entulho vira caminho, parede desabada esconde segredo.
  No motor: poucas peças repetidas (coluna inteira/quebrada, arco inteiro/partido, parede com blocos faltando, coluna tombada, entulho).
- **O AMBIENTE, a lista enxuta (Pedro, 16/12):** NECESSÁRIO: o LÍQUEN de luz fria que substitui o céu depois do cap. 4, nascendo onde a água
  passa (o limo do cap. 2 é a semente). DEPOIS: o CAMPO DOS DADOS DE PEDRA (dados gigantes dos julgamentos antigos, vistos de uma passarela) no
  cap. 5 ou 6, que ainda não têm o seu momento (o 4 já tem a cachoeira e a cidade). SE O PEDRO QUISER: mariposas em volta do fogo (desde o cap. 1,
  o cenógrafo confere que não viram dica). FORA: correntes de ar, cinza pelos furos, a máquina da Casa pelas frestas.
- **MAIS VIDA NO AMBIENTE (Pedro, 20/12; barato, sem pesar no celular):**
  - [x] **mariposas no fogo** (20/12, DESIGN §235): um enxame só do motor, em volta das tochas de enfeite e dos braseiros ACESOS mais perto do
    jogador (alta 4 fogos, média 3, baixa e «reduzir movimento» nenhum); nenhuma perto de escrita, lousa ou tocha de puzzle; −1 chamada de desenho.
  - [x] **pó nos feixes** (20/12, DESIGN §235): conferido feixe a feixe; só faltava a luz do furo do UM descendo pelo vão do poço (ganhou o pó).
  - [ ] reflexo de verdade e água nova: fora deste pedido.
  - [x] **glifos legíveis no mundo** (20/12, DESIGN §236): as mipmaps «nítidas» das escritas (a cal fica clara e o sulco um fio escuro de longe;
    o giz dos autos um tico mais claro no escuro); contraste mediano 65 → 91 nos caps. 2 e 3; e as **mariposas** um pouco maiores, de asa batendo.
- **O MUNDO EM DUAS METADES (Pedro, 16/12; regra no CLAUDE.md):** capítulos 1–3 e 4–7; só se monta a metade do jogador; cruzar só pela
  passagem 3→4 e pelo elevador cidade dos ecos ↔ Biblioteca; o carregamento é a própria viagem, nunca uma tela de load. Entra na planta do
  capítulo 4 e o motor é feito antes da 1ª sala do capítulo 4.
- **O Contador conta histórias** (proposta aprovada pelo Pedro, 16/12; fazer depois, com o narrador no `docs/ROTEIRO_CENAS_4-7.md`): «contador» é
  quem conta números e quem conta histórias (es: igual; en: *teller*). Na cidade dos ecos (o centro dos caps. 4 a 6), a cada volta do jogador ele
  «conta» um pedaço da história antiga SEM texto corrido: só números e as poucas palavras dele, e os ecos da cidade encenam como um teatro de luz
  (o Juiz diante da Casa, a pergunta, a Casa trocando ALGUÉM por VOCÊ, um Escrivão virando eco, o próximo pegando o giz). Cada história vista vira
  um desenho no caderno («o que o Contador mostrou»). Liberam conforme o jogador avança; a última, perto do fim, sem entregar a nota do cap. 5.
  É o lugar para quem quer a lore inteira; quem só quer os puzzles não é obrigado a ver.
  **O SINO (Pedro, 16/12):** para ninguém perder as histórias sem saber que existem. Na praça da cidade há um sino grande; na 1ª visita ele está
  MUDO (sem badalo, o Contador sentado embaixo, contando) — a coisa diferente que se vê e não se entende. Quando uma história fica pronta, o sino
  toca, ouvido de qualquer lugar dos caps. 4 a 6, de longe, pela rocha, sempre num momento calmo depois de um puzzle (nunca no meio de um, nunca
  em sala com tempo). Na 1ª vez, uma cena curta: o jogador para e olha em volta, o dado vira os olhos para o lado de onde vem o som, um pensamento
  («Um sino? Aqui embaixo?»), talvez uma fala do dado. Das vezes seguintes, só o som e o olhar do dado. O mapa do caderno marca um sininho sobre a
  cidade enquanto houver história esperando (navegação de história, não dica de puzzle). Pode haver também, na praça, algo que parece puzzle e só
  se resolve depois (o Pedro achou que puzzle no centro não precisa; fica opcional).
  **A PLACA NA PAREDE (Pedro, 16/12; substitui o «algo que parece puzzle»):** na praça, uma placa de pressão NA PAREDE, ligada ao sino. O
  jogador pode arremessar o dado de Peso contra ela: o dado bate e cai, e o sino BADALA UMA VEZ SÓ; os ecos da praça param, murmuram (o som
  deles), olham para o jogador e voltam ao que faziam. Nada ensina isso e nada pede: a praça é aberta, sem porta, com a saída à vista, para ficar
  claro que é opcional. Quando o Contador tem uma história, a cena mostra ELE entrando na parede (ele anda por dentro das superfícies) e ficando
  em cima da placa: o sino badala muitas vezes seguidas (5, 6) e é assim que ele REÚNE os ecos para contar. O jogador já conhece a placa e o
  sino, e entende sozinho. Na história, o sino é o «chamado» (cada eco repete o último dia até ser chamado). **Sem bônus de face nova** para
  segurar a placa (Pedro: complexidade a mais, só para um lugar).
  **A CHEGADA DEPOIS DO SINO (Pedro, 16/12):** cada vez que o sino tocou e o jogador volta à praça, ao entrar começa uma cena (as faixas pretas
  em cima e embaixo, como nas outras cenas do jogo): os ecos já estão REUNIDOS, parados em posições diferentes do dia a dia, arrumados de um jeito
  específico para a história. O jogador reage por pensamento («Parece que está acontecendo alguma coisa.»), e então o Contador conta.
  **A CIDADE COMO LIVRO DE HISTÓRIA (Pedro, 16/12; proposta em discussão, o número e a ordem a aprovar):** a 1ª visita mostra a sociedade como
  era (os ecos no dia a dia, cada um no seu ofício); depois, as histórias do Contador, encenadas pelos ecos, até a última, 1 ou 2 salas antes do
  Juiz, sobre o Juiz e o Contador. Proposta: 6 histórias (uma por face do dado; o sino badala o número da história):
  1 (cap. 4, meio) a Casa e a lei antiga: um julgamento que funcionava (lançado, atravessa, o dado pousa);
  2 (cap. 4, fim) a noite da estrela que caiu: a luz no céu, o fogo na Casa (a cena do meteoro);
  3 (cap. 5, antes da nota) o boato: a praça reunida em volta do dado, «ALGUÉM ACENDER CASA» passando de boca em boca;
  4 (**cap. 6**, decisão do Pedro de 23/12; era o 5) o Juiz pergunta em vez de lançar; a Casa pega um VOCÊ (a pista do final secreto para quem assiste tudo);
  5 (cap. 6) o ciclo: os Escrivães um depois do outro, cada um virando eco, até a sexta (junto da confirmação do Contador no cap. 6);
  6 (cap. 7, no alto da descida, a última) o Juiz e o Contador: quem o Contador foi; ele termina de contar e para.
  Cada história vira um desenho no caderno, no estilo dos murais da tela de carregamento.
  **COMO SE CONTA (Pedro, 16/12; substitui a encenação em 3D):** ao chegar, os ecos estão reunidos perto do sino, com o Contador. Perto dele,
  «Ouvir» (como com o Escrivão). Ele começa a riscar na parede e a cena passa para uma TELA DE DESENHO no estilo da tela de carregamento (o
  desenho tribal, traço a traço, animado), quadro a quadro: a cidade vivendo, os ecos, a estrela caindo... Embaixo, a LEGENDA EM GLIFOS (o que o
  Contador diz: números e poucas palavras); as palavras que o jogador já conhece aparecem traduzidas embaixo de cada glifo, as que não conhece
  ficam só em glifo. Cada história fica no caderno e pode ser revista: quem aprender palavras novas depois entende mais da mesma história (um
  motivo para voltar). Na parede da praça, o desenho fica riscado depois. Vantagens: mais detalhe que a encenação com ecos em 3D, mais barato de
  fazer, e o mesmo padrão dos murais refeitos (a outra decisão de 16/12).
  **Embaixo do glifo vai a ANOTAÇÃO DO JOGADOR** (a lápis, como na Cópia do caderno), nunca uma tradução oficial: o jogo nunca traduz.
  **COMO O JOGADOR ENTENDE A HISTÓRIA (Pedro, 16/12):** a meta é o CONTEXTO, não o vocabulário inteiro. Quem procurou saber tem de entender o
  contexto de cada história (não precisa saber o nome «juiz» ou «contador»; pode achar que é um rei, tudo bem); o que NÃO pode é ficar totalmente
  perdido. Não é preciso responder tudo (como The Witness). Por isso: (1) o DESENHO conta o enredo sozinho; (2) a legenda usa sobretudo palavras
  já ensinadas, e pode trazer MAIS DE UMA palavra nova por história (sem a regra de uma só, que limitaria demais); (3) nomes difíceis podem ser
  compostos de glifos conhecidos (ex.: JUIZ = ALGUÉM + JULGAR, «alguém que julga»; a decidir com o narrador); (4) antes de entrar no jogo, cada
  história passa pela LEITURA ÀS CEGAS: um agente que só conhece as palavras ensinadas até ali lê os glifos e a descrição dos desenhos e diz o
  que entendeu; se não pegou o contexto, reescreve. Exemplo da 1ª (tudo com palavras dos caps. 1 a 3): OS CONTÁVEIS MUITOS MEMÓRIA · ALGUÉM
  DIZER BOATO MEMÓRIA · CASA JULGAR MEMÓRIA · DADO DIZER VERDADE CONFIRMADO. O resto do método (páginas de desenho que confirmam palavras em
  grupo, releitura dos textos antigos, verificador do «leitor curioso») fica como proposta, para decidir junto com o plano de ensino das 174.
  (Pedro, 16/12: as páginas de desenho que confirmam palavras NÃO entram; o verificador fica para depois.)
  **A RELEITURA: AS CONVERSAS NO CADERNO (ideia do Pedro, 16/12):** cada cena ou conversa vira uma página no caderno: no topo, um quadro da cena
  (ex.: o Escrivão na boca do poço), e embaixo o diálogo inteiro, na ordem, fala por fala, com a anotação do jogador embaixo de cada glifo (a lápis,
  a atual, então a página «melhora» sozinha conforme ele aprende). Rever a cena animada não (pesado demais); a página basta. Proposta do
  coordenador: quadro pré-capturado por cena (uma imagem pequena no estilo do jogo, sem gravar nada no aparelho), tocar num glifo anota ali (como
  a Cópia), e as histórias do Contador entram na mesma seção com os desenhos dela.
  Formato (conversa com o Pedro, 16/12; ainda não feito): Índice → Conversas → lugares por capítulo («O Poço»...), só as já vistas; cada conversa em VÁRIAS páginas,
  UMA POR TRECHO DE FALA, com o quadro tirado no momento exato daquelas falas (no Poço: o Escrivão lá em cima com as falas dele; o dado no chão
  com as dele). Momento sem fala (o dado caindo) não vira página. Quadros carregam só ao abrir a página.
  O protótipo da 1ª história (`?vitrine=conto`, 16/12): quatro quadros riscados (a cidade; a Casa; o lance; o pouso), legenda «VIVER TODOS
  CONTÁVEIS MEMÓRIA · CONTÁVEIS FAZER UM GRANDE CASA MEMÓRIA · CASA JULGAR ALGUÉM MEMÓRIA · CASA DIZER VERDADE CONFIRMADO» (sem LANÇAR, o segredo; texto final é do
  narrador). A Casa desenhada como dado FICA (Pedro, 16/12: quem descobre o segredo aqui procurou e merece). No jogo: anotações grandes e o desenho mais lento.
  **AS HISTÓRIAS EM ORDEM (proposta do coordenador sobre a ideia do Pedro, 16/12; aguarda o Pedro):** seis, como as faces; todas feitas no
  motor (ecos encenando, o Contador contando números), sem texto corrido:
  1. cap. 4, 1ª chegada (sem sino): a cidade no dia a dia, cada eco no seu ofício — como era a vida dos Contáveis;
  2. cap. 4, 1º sino: a praça reunida em volta de um dado: um julgamento antigo, o dado LANÇADO e pousando (a lei de antes);
  3. cap. 5, 2º sino (antes da nota): a estrela que cai sobre a Casa e a incendeia; o povo acha o fogo e nasce o boato «ALGUÉM ACENDER CASA»;
  4. **cap. 6** (Pedro, 23/12; era o 5, depois da nota), antes da do ciclo: o Juiz diante da Casa PERGUNTA em vez de lançar; a Casa troca ALGUÉM por VOCÊ;
  5. cap. 6, 4º sino: o ciclo — quem pergunta vira Escrivão, o anterior vira eco; a fila de Escrivães contada até CINCO (para antes do seis, que
     é a cena da s8 com ela);
  6. cap. 7, 1ª sala, no alto da descida, uma ou duas salas antes do Juiz (sem sino: ele está ali): a última — o Juiz e o próprio Contador
     (o que o Juiz era para ele, a vez dele de escrever); no fim, ele apaga a própria conta e para de contar.
- **Os desenhos nas paredes no nível da tela de carregamento** (Pedro, 16/12; **17/12: virou a primeira tarefa antes do capítulo 4, ver «Próximos passos»; o modelo é o mural do Contador, `?vitrine=conto`**): os murais das paredes (por exemplo
  na sala da primeira gema do capítulo 1, a Cisterna) estão bem abaixo dos desenhos da tela de carregamento, que são mais detalhados e têm cara de
  desenho tribal de verdade. Refazer TODOS os desenhos de parede do jogo nesse padrão, e os novos já nascerem nele.
- **A grade no chão do Poço** (Pedro, 16/12; só guardada, não fazer agora): um ralo de ferro redondo no meio do chão do Poço, embaixo do disco de luz, para a luz do furo do UM descer até a sala do Juiz no capítulo 7 (`docs/CAPITULOS_4-7.md` §6, D5).
- **O jogador reage por pensamento às cenas de personagem** (Pedro, 16/12): o jogo não tem voz, então o pensamento dele cria a conexão («O que será que ele quer?», «Ele disse… ou foi impressão minha?», «Eu lembro dele. Era ele no poço.»). Vale do capítulo 4 em diante (`docs/ROTEIRO_CENAS_4-7.md`); **depois**, passar pelas cenas do Escrivão dos capítulos 1 a 3 e acrescentar as reações (a lista está no fim do roteiro de cenas).
- **O site está fora dos buscadores** (`<meta name="robots" content="noindex…">` no `index.html`, pedido do Pedro, 15/12): tirar a linha quando for divulgar o link do jogo.
- **Trailer v6 APROVADO pelo Pedro (14/12) — é o trailer final por enquanto.** Sem o pisca (§211), final: o Juiz termina a frase, brilho dourado com harpa/celesta/coro, «tum» no corte para o preto, 1 s de preto, logo com sopro grave e «Coming soon». Refazer: `tools/trailer/v5/montar6.py` + `trilha5.py --v6` (o MP4 não fica no repo).
- **Trailer v5 APROVADO pelo Pedro (14/12):** só o jogo de verdade, música e sons do jogo (`tools/trailer/v5/`, `docs/TRAILER_ROTEIRO.md` «Versão 5»). O MP4 não fica no repositório (81 MB); refazer pelos scripts.
- **Trailer: PARADO (13/12, pedido do Pedro).** Quatro versões feitas, nenhuma ficou boa (a v4, pelo roteiro dele, foi «a pior»). Retomar só quando ele pedir. Roteiros, decisões e scripts em `docs/TRAILER_ROTEIRO.md` e `tools/trailer/`, `tools/trailer_audio*.`. Ideia para a volta: só com o que JÁ EXISTE no jogo (as cenas inventadas para o trailer — vitrines, frase falsa, luz pintada na montagem — destoaram, na leitura do Pedro); gravar jogando de verdade (o Pedro, com gravador de tela) e montar com edição humana, em vez de câmera automática.
- **O que piscava (14/12, `DESIGN.md` §211):** z-fighting em todas as salas (faces coplanares sem dono: a ombreira da Placa, o tampo do Fogo que Corre...); agora `coplanar.ts` dá dono a cada uma no carregamento (a peça menor fica, a maior recua 2,5 mm); a luz com sombra sem vaga não apaga mais a chama. O Juiz ganhou o BRILHO que corre a linha quando ele termina de talhar; trailer v6 montado com o final novo (frase inteira, brilho, corte para o preto, 1 s, logo), à espera do som.
- **A sala do Juiz para o trailer novo (14/12, `DESIGN.md` §210):** `?ir=juiz`, fora da planta e sem salvar: o corredor que se desfaz, o branco, o escuro com o dado na mão, o tremor e a revelação do Juiz inteiro (o contorno que acende, o sopro, a fala talhada); ganchos de gravação em `__juizSala`. Falta: a linha dele (narrador) e o som da revelação (sonoplasta).
- **28/12: o Pedro voltou ao assunto** (tirar do alcance do jogador o PUZZLES.md, a língua e as traduções). Feito: as traduções saíram do jogo publicado, e ele recebeu a cópia do projeto (dois zips). Recomendado,
  e **DECIDIDO com ele (28/12): o repositório fecha só quando a versão instalável estiver pronta**, antes de a página da Steam ir ao ar (o link atual fica só para conhecidos): em vez de apagar os documentos (as ferramentas precisam deles, e as versões antigas continuariam à vista), **repositório PRIVADO**, com o jogo completo servido por um 2º projeto do Vercel.
  Cuidado: o github.io sai do ar. A Vila do Forno sai junto e tudo bem: era só um teste (Pedro, 28/12), não precisa de lugar novo, mas nada se apaga antes disso; o progresso salvo fica preso ao endereço antigo.
  - **Idiomas do lançamento (Pedro, 28/12): só português, inglês e espanhol.** O chinês simplificado foi estudado e fica de fora: sem um nativo para revisar, uma tradução ruim traz avaliação ruim. Só volta à conversa depois do lançamento, se a Steam mostrar procura vinda da China. **Os glifos ficam como estão.** O texto curto da loja é a opção A de `loja/pagina.md` (a recomendada), salvo se ele pedir outra.
- **Proteger as soluções e a história (conversado com o Pedro em 11/12; fazer depois, quando ele pedir).** O repositório é público (o GitHub Pages
  grátis exige), e `PUZZLES.md`, `HISTORIA.md`, `DESIGN.md`, `docs/` e os verificadores entregam tudo. Plano sem pagar nem mudar o site: (1) um
  2º repositório PRIVADO para os bastidores, deixando no público só o que o site precisa; (2) depois, reescrever o histórico do público para tirar
  esses arquivos das versões antigas (irreversível: só com o ok explícito do Pedro e cópia no privado antes); (3) respostas das lousas e frases
  guardadas cifradas e o código publicado ofuscado. Servidor que valida puzzle: não (o jogo deixaria de funcionar offline).
- **As constelações são o segredo mais fundo do jogo (Pedro, 30/11):** cada uma com ideia própria e **difícil de achar** (achar que existe já é
  parte do puzzle); nem toda constelação precisa dar gema. O capítulo 1 fica como está (C1, C2, C3, C6 e a C-Bib); o capítulo 2 tem duas (C7 e
  a C8, refeita); dos capítulos 3 em diante, menos (uma por capítulo, no máximo duas). **A C8 nova está no jogo (05/12, opção A do Pedro,
  DESIGN §156):** a lona que queima e esconde a lousa, a capa polida do parapeito que só o giz esfregado mostra, as placas que travam e fazem do
  dado a pena; a antiga (as pedras nas cordas) saiu. Ela dá a mesma gema `c8` (o orçamento do capítulo é 3; quem já a tinha, continua com ela).
- **FAZER ficou sem achado no cap. 2 (07/12, DESIGN §174.2):** a porta da s6 pede DIZER e os autos registram FAZER. O narrador sugere o lema
  «DIZER IGUAL FAZER» numa folha dela, antes do cap. 5 (HISTORIA.md K2). Pendente: não fazer agora.
- O giz no chão de longe vira pontinhos: garantir no mínimo 1 pixel de tela no traço (proposta do cenógrafo, `DESIGN.md` §141.1).
- Build da armação do dado; ranking por número de arremessos; minimapa com anotações persistentes (`CLAUDE.md`, «ficam para depois»).
- Os segredos opcionais estilo Metroidvania que precisam de faces futuras (a gema escondida da sala 4 do cap. 1 espera o Eco).
- O jogo não usa mais o Supabase nem o GoatCounter (v452, `DESIGN.md` §330): o Pedro pode apagar o projeto e a conta quando quiser.
- **Feito (03/12), falta o Pedro ver o vídeo (`docs/videos/tribunal_peso_caderno.mp4`).** Quando o jogador ganha o Peso (Tribunal), o dado diz «IGUAL» · «VOCÊ ABRIR LIVRO»
  (a frase do Vestíbulo), o caderno pulsa como na folha nova e abre na página das faces, onde a interrogação virou o IGUAL; pensamento «Agora
  são duas.» · «O símbolo que acendeu na parede.» (3 idiomas); ao fechar, «PLACA». Os passos e o caso de quem não abre: `DESIGN.md` §149
  (a página das faces: §147).

- **Um projeto no mesmo universo, depois do jogo (ideia do Pedro, 02/12):** uma história de antes do jogo sobre os Contáveis (um joguinho, um
  livro ou um diário). Só depois de «Sentença» terminado, para não entregar os segredos (a Casa ser um dado, a pergunta do Juiz).
  Ideia de formato (Pedro, 03/12): um jogo de puzzle e aventura em **terceira pessoa, câmera isométrica**, personagem 3D e o mesmo pixel art;
  um Contável como protagonista, **no auge da civilização**; os mesmos glifos e dados; puzzle e aventura sem combate (Pedro, 03/12): andar, pular, correr,
  mecanismos que levantam o chão para alcançar lugares, e a língua no centro (ideia: escrever a giz dá um efeito que passa, porque é boato;
  lançar o dado sobre a frase o deixa para sempre, porque vira pedra). **Mockup aprovado pelo Pedro (03/12):**
  `docs/mockups/isometrico/` (a cena, o código e as imagens). Só depois de «Sentença» terminado.

- **O mundo dos Contáveis** (02/12): conversado com o Pedro em `docs/mundo/MUNDO.md` (a base do universo antes da bíblia e dos livros). Daí
  saem, depois: os livros da Biblioteca (estilo Skyrim) e os murais do céu noturno na Biblioteca.

- **Botão de inspecionar e livros pela Casa: não por enquanto** (Pedro, 03/12). Talvez, perto do fim, uma sala com o resto do conhecimento dos
  Contáveis (`docs/mundo/MUNDO.md`).

## Onde está cada coisa
| assunto | documento |
|---|---|
| o estado e o próximo passo | **este arquivo** |
| a história inteira (a bíblia, aprovada) | `HISTORIA.md` |
| a língua e a gramática | `LINGUA.md`; as 174 palavras em `tools/lexicon.mjs` → `docs/lingua/LEXICON.md` |
| a direção de arte | `DIRECAO_DE_ARTE.md` |
| a solução de cada puzzle | `PUZZLES.md` (provada em `tools/verify_*.mjs`) |
| o projeto do capítulo 2 | `docs/cap2/` (planta, puzzles, textos, arte, som, a passagem) |
| as decisões e o porquê (o diário do projeto) | `DESIGN.md`; o índice «como é hoje» fica no começo dele |
| as regras de trabalho (planta antes, 3 idiomas, enigmista, decisões de detalhe) | `CLAUDE.md` da raiz |
| o catálogo completo do que existe no jogo | `docs/VISAO_GERAL.md` |
| a interface de lançamento | `INTERFACE.md` |
| as propostas antigas da sessão de puzzles (histórico) | `PUZZLES_PROPOSTAS.md` |
