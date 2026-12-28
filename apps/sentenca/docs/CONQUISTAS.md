# As conquistas (Steam)

> **Estado (27/12): LISTA APROVADA pelo Pedro («Eu gostei de todas aí, eu só mudaria essa cartógrafo»), textos revistos pelo `narrador` e LIGADA NO JOGO** (`src/story/conquistas.ts`, `DESIGN.md` §319).
> São **39**, das quais **16 ocultas**. Na web nada aparece: ficam guardadas no aparelho. Os ícones: `tools/conquistas_icones.mjs` → `loja/conquistas/` (256×256, a colorida e a apagada; `folha.png` mostra todos). Falta só a Steam.

## As regras
1. **Nenhuma conquista à vista conta o que vem.** As ocultas só mostram título e texto depois de ganhas. Mesmo assim há sites que listam as ocultas de todo jogo: por isso o texto delas também não entrega nada.
2. **Nada diz quantos finais há** (`docs/cap7/textos.md`): os finais ficam misturados com as outras ocultas e têm todos o mesmo texto, «Termine o jogo.».
3. **O nome interno também é público:** na Steam usar só `S01` a `S39`, na ordem abaixo, nunca `final_secreto`.
4. **As faces do dado não têm conquista própria:** cada uma chega no fim de um capítulo, e seriam duas conquistas no mesmo instante. Também não se escreve o nome delas (o jogo não o mostra, `DESIGN.md` §147).
5. **Nenhuma pede pressa nem jogar tudo de novo**, e nenhuma se perde para sempre: quem errou uma sala ou uma pergunta consegue num jogo novo.
6. **O jogo tem a lista dele** (pedido do Pedro, 28/12): «Conquistas» no menu do título e da pausa, com as 39, as datas e quanto falta. Quem ganha uma vê um aviso pequeno no canto (desliga-se em Configurações → «Avisar conquistas»; na versão da Steam quem avisa é ela). As ocultas aparecem como «Oculta», juntas no fim, sem nada que diga o que são nem quantos finais há.

## O caminho

| Nº | | Português | English | Español | Quando |
|---|---|---|---|---|---|
| S01 | à vista | **Fundo do Poço**: Acorde onde você caiu. | **Rock Bottom**: Wake up where you fell. | **Fondo del Pozo**: Despierta donde caíste. | o fim da cena de acordar |
| S02 | à vista | **Primeira Brasa**: Acenda a primeira luz. | **First Ember**: Light the first fire. | **Primera Brasa**: Enciende la primera luz. | o 1º braseiro aceso |
| S03 | à vista | **Letra de Outra Pessoa**: Pegue o caderno. | **Someone Else's Handwriting**: Take the notebook. | **Letra Ajena**: Recoge el cuaderno. | o marco `caderno` |
| S04 | à vista | **O Ato**: Termine o capítulo 1. | **The Act**: Finish chapter 1. | **El Acto**: Termina el capítulo 1. | o cartão de fecho do capítulo |
| S05 | à vista | **A Medida**: Termine o capítulo 2. | **The Measure**: Finish chapter 2. | **La Medida**: Termina el capítulo 2. | idem |
| S06 | à vista | **As Testemunhas**: Termine o capítulo 3. | **The Witnesses**: Finish chapter 3. | **Los Testigos**: Termina el capítulo 3. | idem |
| S07 | à vista | **O Nome**: Termine o capítulo 4. | **The Name**: Finish chapter 4. | **El Nombre**: Termina el capítulo 4. | idem |
| S08 | à vista | **A Ordem**: Termine o capítulo 5. | **The Order**: Finish chapter 5. | **El Orden**: Termina el capítulo 5. | idem |
| S09 | à vista | **O Silêncio**: Termine o capítulo 6. | **The Silence**: Finish chapter 6. | **El Silencio**: Termina el capítulo 6. | idem |
| S10 | oculta | **O Veredito**: Chegue ao último capítulo. | **The Verdict**: Reach the last chapter. | **El Veredicto**: Llega al último capítulo. | o cartão de abertura do capítulo 7 |
| S11 | à vista | **A Casa Inteira**: Entre em todas as salas. | **The Whole House**: Enter every room. | **La Casa Entera**: Entra en todas las salas. | todas as salas do caderno visitadas |

## As gemas (cada conquista fecha uma face do dado no fundo do caderno)

| Nº | | Português | English | Español | Quando |
|---|---|---|---|---|---|
| S12 | à vista | **Um Furo**: Ache uma gema. | **One Hole**: Find a gem. | **Un Agujero**: Encuentra una gema. | 1 gema |
| S13 | à vista | **Par**: Ache 3 gemas. | **Pair**: Find 3 gems. | **Pareja**: Encuentra 3 gemas. | 3 gemas (`facesDone` = 2) |
| S14 | à vista | **Trinca**: Ache 6 gemas. | **Three of a Kind**: Find 6 gems. | **Trío**: Encuentra 6 gemas. | 6 gemas |
| S15 | à vista | **Quadra**: Ache 10 gemas. | **Four of a Kind**: Find 10 gems. | **Póker**: Encuentra 10 gemas. | 10 gemas |
| S16 | à vista | **Quina**: Ache 15 gemas. | **Five of a Kind**: Find 15 gems. | **Repóker**: Encuentra 15 gemas. | 15 gemas |
| S17 | à vista | **Dado Cheio**: Ache as 21 gemas. | **Full Die**: Find all 21 gems. | **Dado Lleno**: Encuentra las 21 gemas. | 21 gemas |
| S18 | oculta | **Olhar para Cima**: Leia o céu de uma sala. | **Look Up**: Read a room's sky. | **Mirar Arriba**: Lee el cielo de una sala. | a 1ª constelação resolvida (C1 a C12) |
| S19 | oculta | **Já Estive Aqui**: Volte e ache o que faltava. | **I've Been Here Before**: Go back and find what was missing. | **Ya Estuve Aquí**: Vuelve y encuentra lo que faltaba. | uma das gemas de volta: `volta`, `museu`, `seguir`, `arquivo` |

## O caderno e a língua

| Nº | | Português | English | Español | Quando |
|---|---|---|---|---|---|
| S20 | à vista | **Folha Solta**: Ache uma folha arrancada. | **Loose Page**: Find a torn-out page. | **Hoja Suelta**: Encuentra una hoja arrancada. | a 1ª folha dela |
| S21 | à vista | **Caderno Inteiro**: Ache todas as folhas. | **The Whole Notebook**: Find every page. | **El Cuaderno Entero**: Encuentra todas las hojas. | as 47 folhas (`herpages.ts`) |
| S22 | à vista | **Cartógrafo**: Risque o mapa sem ninguém pedir. | **Mapmaker**: Draw on the map without being asked. | **Cartógrafo**: Dibuja en el mapa sin que nadie te lo pida. | o 1º risco ou carimbo **depois** do tutorial do caderno (o risco obrigatório não vale: Pedro, 27/12) |
| S23 | à vista | **Eu Sabia**: Acerte uma pergunta do dado. | **I Knew It**: Get one of the die's questions right. | **Lo Sabía**: Acierta una pregunta del dado. | a 1ª pergunta certa |
| S24 | à vista | **Fluente**: Acerte todas as perguntas do dado. | **Fluent**: Get all of the die's questions right. | **Con Fluidez**: Acierta todas las preguntas del dado. | todas as perguntas do `QUIZ` com `ok` |
| S25 | oculta | **Sem Sotaque**: Acerte de primeira todas as perguntas do dado. | **No Accent**: Get all of the die's questions right on the first try. | **Sin Acento**: Acierta a la primera todas las preguntas del dado. | todas com `ok` e `tries` = 1 |
| S26 | oculta | **Pelo Menos Honesto**: Diga que não sabe. | **At Least I'm Honest**: Say you don't know. | **Al Menos Soy Honesto**: Di que no lo sabes. | escolher «não sei» |
| S27 | oculta | **Minha Letra**: Escreva a giz pela primeira vez. | **My Own Handwriting**: Write in chalk for the first time. | **Mi Propia Letra**: Escribe con tiza por primera vez. | a 1ª escrita a giz aceita |
| S28 | oculta | **Boa Conversa**: Converse a giz com alguém. | **Good Talk**: Have a chat in chalk. | **Buena Charla**: Conversa a tiza con alguien. | a 1ª resposta de um eco |

## As histórias

| Nº | | Português | English | Español | Quando |
|---|---|---|---|---|---|
| S29 | oculta | **Era Uma Vez**: Ouça uma história até o fim. | **Once Upon a Time**: Hear a story through to the end. | **Érase una Vez**: Escucha una historia hasta el final. | a 1ª história do Contador, sem pular |
| S30 | oculta | **Plateia Fiel**: Ouça todas as histórias. | **Loyal Audience**: Hear every story. | **Público Fiel**: Escucha todas las historias. | as cinco histórias |

## O jeito de jogar

| Nº | | Português | English | Español | Quando |
|---|---|---|---|---|---|
| S31 | à vista | **A Casa Recusou**: Erre uma vez. | **The House Refused**: Get it wrong once. | **La Casa lo Rechazó**: Equivócate una vez. | a 1ª recusa |
| S32 | oculta | **Teimosia**: Seja recusado 50 vezes. | **Stubborn**: Get refused 50 times. | **Terquedad**: Que te rechacen 50 veces. | 50 recusas somadas |
| S33 | oculta | **De Primeira**: Passe pela última sala de um capítulo sem errar. | **First Try**: Clear the last room of a chapter without a mistake. | **A la Primera**: Supera la última sala de un capítulo sin equivocarte. | a última sala de puzzle de um capítulo, com zero recusas |
| S34 | oculta | **Volta Aqui!**: Perca o dado num buraco sem fundo. | **Come Back Here!**: Lose the die down a bottomless pit. | **¡Vuelve Aquí!**: Pierde el dado en un agujero sin fondo. | o dado cai no abismo e volta |

## Os fins

| Nº | | Português | English | Español | Quando |
|---|---|---|---|---|---|
| S35 | oculta | **Como Está Escrito**: Termine o jogo. | **As It Is Written**: Finish the game. | **Como Está Escrito**: Termina el juego. | final `conf` |
| S36 | oculta | **Céu Aberto**: Termine o jogo. | **Open Sky**: Finish the game. | **Cielo Abierto**: Termina el juego. | final `nao` |
| S37 | oculta | **Outra Vez**: Termine o jogo. | **Once More**: Finish the game. | **Una Vez Más**: Termina el juego. | final `denovo` |
| S38 | oculta | **Do Outro Lado**: Termine o jogo. | **On the Other Side**: Finish the game. | **Al Otro Lado**: Termina el juego. | final `lancar` |
| S39 | à vista | **Até a Última Linha**: Veja os créditos até o fim. | **Down to the Last Line**: Watch the credits to the end. | **Hasta la Última Línea**: Mira los créditos hasta el final. | os créditos sem pular |

## Como funcionam no jogo
1. **Um lugar só escuta tudo:** `src/story/conquistas.ts`. As regras (uma por conquista) estão em `src/story/conquistasRegra.js`, e o verificador corre as mesmas.
2. **São do aparelho, não do espaço de jogo:** um jogo novo não as apaga; as recusas (S32) e as histórias (S30) somam-se entre jogos.
3. **Quem já jogou recebe na hora** as que se conferem pelo salvo. As que contam um gesto (o mapa, o giz, a conversa, o abismo, a história sem pular, os créditos) valem daqui em diante.
4. **S22:** o risco que o tutorial do caderno pede não conta (Pedro, 27/12); um risco ou carimbo depois dele, sim.
5. **S33:** olha a sala do altar de cada capítulo (1 a 6), no jogo de agora: uma recusa nela, e só um jogo novo a dá por aquele capítulo.
6. **S34:** o dado tem de voltar à mão de mais de 14 m abaixo dos pés (o abismo e a fenda; nenhum fosso de sala chega lá). **S39:** apressar os créditos por mais de um toque não conta.
7. **Os links de teste (`?ir=`, `?intro=0`) não ganham nada.** Conferir: `node tools/verify_conquistas.mjs` (entra no `npm run verificar`) e, no jogo de verdade, `node tools/verify_conquistas_jogo.mjs --url <servidor>`.

## O que falta
1. **O Pedro:** a conta de desenvolvedor da Steam, quando quiser lançar (é dele, com a taxa dela).
2. **A ligação com a Steam:** na versão instalável (Electron), a janela põe `window.steamConquista(id)`, que chama a Steam com S01 a S39. O jogo já a chama; repete as já ganhas a cada abertura, para o caso de a Steam ter perdido alguma.
