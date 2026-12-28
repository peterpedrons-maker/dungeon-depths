# O trailer da Steam (28/12)

**A versão final (28/12):** o Pedro aprovou o 6º rascunho («Ficou ótimo agora»); é ele, gravado em 1920 × 1080 a 60 quadros por segundo, nos três idiomas, com o logo novo (`DESIGN.md` §326) no cartão do
fim: as letras nascem do branco aos pares, em pedra fria, e na última nota a luz dourada corre pelo alto delas, da esquerda para a direita (antes, o triângulo pegava fogo). `monta.py` põe todos os
pedaços no mesmo formato de cor. A gravação: `final.sh`; os sons: `som.mjs`; a música: `musica.py`; a montagem: `monta.py <idioma>/clips,comum/clips musica.wav saida.mp4 1920x1080 60`.

**A 3ª versão (28/12):** até o fim dos lugares, o Pedro gostou («até o segundo 54 o trailer estava legal»). O que vinha depois caiu (a volta à mesma parede, a música que afinava, o corte). Agora, a pedido dele: o corredor que
desce para a luz (`fim_tunel`: as pedras se soltam e por baixo delas há escrita; `fim_luz`: a corrida até o branco), e **do branco nasce o nome**: a luz recua aos quadradinhos, os símbolos em volta se apagam um a um, cada par de letras
assenta numa nota do tema, e o triângulo pega fogo na última. A música sobe sem parar do mundo até o branco, e ali o tema acaba pela primeira vez. As paredes do Tribunal foram gravadas de novo, com as lajes (`DESIGN.md` §325). 70 s.

**APROVADO pelo Pedro (28/12, «Agora acho que está ótimo!»): a versão final, em português, inglês e espanhol.** Para refazer os arquivos: `final.sh`, `som.mjs`, `musica.py` e `monta.py`.

**O dado que fala (28/12, pedido do Pedro: «ele deveria mover o rosto, porque ele fica estático e não dá a entender que ele tá falando»).** O rosto do dado caído passou a falar no próprio jogo
(`DESIGN.md` §327: boca, sobrancelhas, olhos, o pulinho de cada palavra), e `dado_acorda` foi gravado de novo. Os tempos são os mesmos: nada mais mudou na montagem.

**A 6ª versão (28/12, quatro pedidos do Pedro sobre o rascunho 5).** 1. *«de repente dá um zoom desnecessário»*: a abertura tem UMA câmera só, parada; o corte de tempo entre as duas falas do
dado acontece no mesmo quadro e não se vê. 2. *A frase como era na 1ª versão*: «Você não sabe ler isto.» por cima da parede, que escurece; embaixo, maior e em brasa, «Ainda.», e corte seco para as salas.
3. *«mostrar mais puzzles […] de ficar repetindo o mural»*: a parede anotada aparece uma vez só (saíram o cartão do erro, o 2º caderno e a 2ª parede), e as salas são oito, em dois grupos, com o caderno no
meio: O Fogo que Corre, a ponte do Peso, O Claustro do Vento (as cortinas escritas queimam), As Gangorras; depois a lanterna trocada, o relógio, O Móbile e o Entulho. Nenhum gesto é a solução da sala.
4. *«Por que aparece branco e depois vira madeira?»*: era a Terra Firme (Cinza Fria), onde o tempo volta e a cinza torna a ser lenha; certo no jogo, incompreensível em 3 s: **o plano saiu do trailer**.
O Eco (`face_eco`) foi gravado de novo e ficou fora: escuro e quase todo chão. Música: as salas tocam em duas partes (`salas()` em `musica.py`), a segunda mais forte; «Ainda.» tem a nota dela. Duração: 1:21.

**A 4ª versão (28/12, pedido do Pedro: «colocar uma cena do dado conversando com o jogador já no início, e depois continuar com o que já temos»; o nome da editora chegou a
ser pensado para a frente e ele preferiu sem).** O trailer abre em `dado_acorda`, a primeira conversa como ela é no jogo (fases 10 a 11.5 de `engine/opening.ts`): o dado caído no fundo
do Poço abre os olhos, leva um susto, olha em volta, olha para quem joga e diz EU CAIR; mais de perto, VOCÊ AJUDAR EU ?; e, com a pergunta ainda no balão, corte seco para a parede com escrita (no rascunho 4 a mão o pegava antes; o Pedro preferiu direto).
Nada é traduzido: quem vê o trailer não entende o dado, e a mensagem «Você ainda não sabe ler isto.» vale para os dois. A câmera fica na linha do olhar de quem joga, mais perto
do que a da cena, e o balão, 2,4 vezes maior (numa janela pequena os símbolos têm de se ler). Música: quase silêncio, só as duas primeiras notas do tema; o resto dele quem dá é a
parede. São 14 batidas (8,8 s); o resto do trailer não mudou. Duração: 1:19.

**A ideia (2ª versão, 28/12): o trailer mostra alguém DECIFRANDO, e errando.** O jogador para diante de uma parede toda escrita; por cima dela, «Você ainda não sabe ler isto.». Ele anota
palpites no caderno, e os palpites aparecem na parede, embaixo de cada símbolo («boca?», «uma porta?»); depois descobre que errou e troca. Vêm as faces, os lugares, e no fim o corredor que se desfaz em escrita, até o branco de onde nasce o nome. **Nenhuma anotação do trailer é o sentido certo de um símbolo** e nenhum plano mostra a solução de uma sala. ~69 s; 1920 × 1080, 60 quadros
por segundo na versão final, uma por idioma (pt, en, es). Tem de funcionar **mudo**.

**Por que a 1ª versão caiu (Pedro, 28/12):** «voce ja deu resposta de algumas coisas, mostrou alguns puzzles que acho que não são os melhores»; a mensagem tinha de vir logo depois de uma parede com inscrições; numa
parte o dado estava fora da mão; faltava «o jogador encarando uma frase na parede com algumas "traducoes" abaixo do glifo que ele anotou»; e texturas piscando (a placa era defeito do jogo, `DESIGN.md` §323; o resto era a
gravação em pixels grossos demais: agora o tamanho «fino», 360 linhas, a 30 ou 60 quadros).

**Regras.** Só o jogo de verdade, pelos olhos do jogador (a mão com o dado, o olhar com mola, o andar do analógico; nada de câmera em trilho nem
cena inventada: `docs/TRAILER_ROTEIRO.md`, as versões 1 a 4). **Fica de fora:** o Juiz e todo o capítulo 7 (menos o corredor da descida, pedido do Pedro, que se corta no branco), os finais, a 6ª face (Atravessar), que
a Casa é um dado, os Escrivães de antes, a marca que falta, as 21 gemas, e qualquer solução de puzzle inteira.

**A ordem de agora** está em `tools/trailer/steam/lista.py`, em BATIDAS: a música (`musica.py`, escrita nota a nota com os instrumentos do jogo, 96 por minuto) e a montagem (`monta.py`) leem a mesma lista, e todo corte cai no
tempo. Medir a piscada de cada plano antes de montar (menos de 1,5% nos planos parados).

**Menos fogo, mais Eco e giz (28/12, pedido do Pedro: «menos puzzle envolvendo fogo e outros envolvendo o Eco e o Giz»).** Saíram `puz_vento`, `puz_rede`,
`puz_movel`, `puz_entulho` (Fogo) e `ponte_peso`. Entraram `eco_ponte` (Vertigem: o dado volta para a mão, no lugar fica um de pontos de luz e a ponte continua no
chão), `eco_sinos` (Domingo: uma nota e a de antes, que volta sozinha), `puz_espelhos` (Sozinha), `giz_escreve` e `giz_responde` (Arrepio: quem joga escreve na parede; um eco
chega, lê e responde em pontos de luz; é a última cena antes do mundo). De oito cenas de puzzle, uma é de fogo. O total continua 130 batidas (81,2 s); a música foi reescrita com os cortes novos.
Nenhuma entrega solução: cada plano diz por quê em `planos_puzzle.mjs`.

**O rascunho 2 (28/12, 65,6 s, português, mandado ao Pedro):** três olhares por paredes escritas, a mensagem por cima da terceira, caderno, parede com os palpites, caderno corrigido, parede outra vez; «Um dado. Seis faces.» com
`puz_lanterna` (Troca), `ponte_peso` (Peso), `puz_relogio` (Deslizar), `puz_cinza` e `puz_entulho` (Fogo); `mundo_agua`, `mundo_cidade`, `mundo_abismo`, `mundo_escrivao`; a parede anotada, o arremesso no braseiro, o logo.
Fora: `mundo_escala` (os dados gigantes sugerem o segredo da Casa) e o Eco (o efeito não se leu em nenhuma tentativa). Falta: a resposta do Pedro, e a gravação final (1920 × 1080, 60 quadros, pt, en, es).

**O rascunho 1, que caiu (28/12, 78 s, português; a ordem e os tempos estão no git, commit `d14a9eb`):** `abre_frase` (O Que a Casa Confirma),
`abre_porta`, cartão «Você não sabe ler isto. Ainda.», `aprende_fogo`, `caderno_brasa`, `dado_voce`, `caderno_voce`, `caderno_ler`, `caderno_perg`,
cartão «Um dado. Seis faces.», `face_fogo`, `face_peso`, `face_eco`, `face_troca`, `face_deslizar`, `mundo_agua`, `mundo_cidade`, `mundo_abismo`, `mundo_casacheia`,
`mundo_cinza`, `mundo_escrivao`, `fim_dado`, cartão com os três símbolos, logo. A música é provisória (a do capítulo 1).

**A leitura às cegas (28/12):** um leitor que só viu os quadros, sem som, leu a frase do fim como «Você lê?» (85% de certeza) e disse que perceber que
conseguiu ler «deu um estalo». **O que melhorar na gravação final:**
1. falta um momento de puzzle resolvido («ah, é assim»): um plano com causa e efeito claros, sem entregar solução;
2. os lugares: a cidade dos ecos muito escura, a sala de `mundo_casacheia` sem ação; escolher vistas com luz, gente (ecos) e movimento, e menos planos;
3. o Peso, o Eco e o Deslizar mais de perto, com o dado maior no quadro; a Troca com a pedra e o buraco no mesmo quadro;
4. o balão do dado maior e com mais contraste;
5. cada página do caderno um pouco mais curta, com a palavra inteira na tela mais cedo;
6. o Escrivão com 1 s a menos; a música própria, com os cortes no compasso.

**Notas do `cenografo` para a gravação final:** a cidade pela praça, olhando para cima (fachadas, feixe de luz, ecos perto; mais clara e viva que o balcão); a
água com o olhar subindo 0,6 s antes (o cristal aparece tarde); o abismo já escorregando no quadro 0, 1 m adiante e com 3,5 s, para passar pelo segundo arco; Casa Cheia
0,7 s antes (o eco se lê entre 0,5 e 1,7 s); a ordem água, abismo, cidade, Casa Cheia, cinza. Em `tools/trailer/steam/receitas.mjs` (gestos testados, planos
não gravados): a Troca da lanterna n'A Obra Parada (a luz vai junto, causa e efeito no mesmo quadro), o Deslizar que acende um braseiro, e o Escrivão
ao longe na sala branca.

**Como se monta.** `som.mjs` refaz o som do jogo de cada plano; `python3 tools/trailer/steam/monta.py <pastas dos clips> <música.wav> <saída.mp4>`.

**Como se grava.** Servidor sem recarga (`npx vite --config vite.nohmr.config.ts --port 5321 --strictPort --host 127.0.0.1`), depois
`TRAILER_OUT=<pasta>/ node tools/trailer/steam/grava.mjs <plano>… [prova=8]`. Os planos são medidos em segundos: o rascunho sai com os valores de
sempre (`FPS=20 TW=960 TH=540`) e a gravação final com `FPS=60 TW=1920 TH=1080`; `TLANG=pt|en|es` muda o idioma do caderno.
