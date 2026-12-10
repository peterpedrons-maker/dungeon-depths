# Capítulo 3 · Eco · a arte (quadro de estilo, proposta do `cenografo` para o Pedro ver)

> Nenhuma sala do jogo mudou: a sala-quadro fica fora da lista (`?vitrine=cap3`, `src/scene/rooms/cap3estilo.ts`) e a paleta proposta só é
> registrada quando ela é montada. Captura: `cap3.png` na pasta de rascunho da sessão (`.../scratchpad/capitulos/`), ao lado das dos caps. 1, 2 e 4.

**«A galeria das testemunhas».** O quadro propõe o capítulo 3 como o lugar onde a obra **cede**: uma galeria comprida e alta (o pé-direito é o
do eco), com a parede da esquerda ainda de cantaria (pilastras, cornija, os bancos de pedra das testemunhas, o alto das fiadas caindo em degraus)
e a da direita já **rocha bruta** (o gerador novo `src/scene/rocha.ts`: folhas e massas deformadas por ruído contínuo, faces chapadas, UV em
metros, textura de lascas com estratos e rachaduras), com uma **escada escavada** subindo nela. Os arcos de reforço vão da pilastra a uma mísula
cravada na rocha; o terceiro caiu, e as aduelas estão no chão. A luz se divide sozinha: o **calor** das tochas fica do lado da obra; o lado da
rocha é o **azul do vazio**; no fundo, um furo da família dos 21 virou **poço comprido e estreito** (o céu é uma moeda lá em cima). A face nova
aparece nos **ecos mudos** (`src/scene/ecos.ts`, §10 da direção de arte: 120 a 250 pontos de um pixel na pele de um vulto, branco-palha frio,
cintilando, sem rosto, capuz nem roxo; de longe gente, de perto poeira), repetindo o que aconteceu ali, cada um no seu laço: **uma condenada de
caderno na mão acende um braseiro que hoje está frio**, uma testemunha **aponta** para ela, outra no fundo aponta também (quem viu só repete),
uma sentada no banco ergue a cabeça, outra olha o céu embaixo do poço (F3, s12 e o tema «as testemunhas», sem a fala do dado). Na parede, acima do
banco, a **contagem de giz** de quem esperou se repete cada vez mais apagada (o eco do último traço, F3 s5). **Paleta proposta (43 cores):** os
pretos viram azuis; a cantaria em dois cinzas quase neutros; seis tons mornos para a pedra perto da chama (sem eles a pedra acesa caía nos
vermelhos do fogo e o brilho da chama virava xadrez vermelho); o branco-palha dos ecos; um azul-claro só para o céu do poço (sem ele o céu caía
no roxo dela); o fogo, o dourado, o marfim, as cores dela e a cal de sempre. A direção pedia ~33: dá para cortar uns oito tons mornos se o Pedro
quiser a paleta mais curta, ao preço de a pedra acesa ficar mais "pintada". **[DECIDIR]** se este é o clima do capítulo; se for, as salas saem
dele (como as do 2 saíram da casa dos pesos). Para ver os gestos parados num instante: `window.__ecoT = 3` no console (só em desenvolvimento).

**O Contador (quadro de teste, `?vitrine=contador`, `src/scene/rooms/contador.ts`; proposta do `cenografo`, 10/12).** O cenário é o quadro
acima sem mudar nada; ele mora no fundo da galeria, no trecho livre da cantaria entre a última pilastra e a porta. É um desenho de **giz velho**
(o mesmo cinza-amarelado da contagem do banco, puxado um pouco para o cinza: mais amarelo, na luz da tocha, caía no dourado da paleta, que é da
escrita acesa), um pouco menor que uma pessoa: o tronco são **três grupos de cinco** empilhados, tombados para a direita como contagem feita à mão
(em pé e paralelos, liam como costelas); braços e pernas são riscos soltos, que não se tocam no cotovelo nem no joelho; e **falta sempre um risco**
(o quinto do grupo de baixo). A cabeça são os **pontos do número** que ele diz, no desenho dos números da língua, com o meio à altura do olho; o 4 e
o 5 ficam como a face de um dado um pouco de lado (a 3/4 da largura) e inclinada ~27°, a conta em que nenhum par de pontos fica a menos de 26° da
horizontal (num quadrado em pé, o par de cima lia como olhos; nenhum giro de quadrado passa de 22°); o 1, o 2 e o 3 ficam como na língua. Sem
contorno de cabeça, boca nem capuz. **Quando conta, se refaz**: o desenho novo se risca um traço por vez (0,15 s cada; o tronco conta de um em um, a
cabeça muda por último), cada risco nasce em giz fresco e envelhece em ~1 s, e o velho some por dissolução pontilhada na mesma ordem, soltando pó
que cai. **Para andar**, ele se desenha na superfície seguinte começando pelas pernas (aqui, a face da pilastra, as pernas passando por cima do
degrau da base) enquanto o da parede se desfaz das pernas para cima; na pilastra ele ergue a **mão de cinco riscos** e conta nos dedos, um dedo por
vez, com a cabeça acompanhando (o "conta nos dedos" do cap. 6). Feito num canvas pequeno por superfície (50 px por metro: mais fino, o traço some no
pixel do jogo), repintado só enquanto algo muda. Capturas em `.../scratchpad/contador/`. Nada do jogo muda sem a chave. **[DECIDIR]** se esta é a
forma dele; ele ainda não fala de verdade (as falas são do `narrador`).
