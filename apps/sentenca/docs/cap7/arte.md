# Capítulo 7 · O veredito · a arte (quadro de estilo, proposta do `cenografo`)

> Só para ver: `?vitrine=cap7` (`src/scene/rooms/cap7estilo.ts`; peças comuns em `src/scene/fundo.ts`). Fora do jogo, sem puzzle, nada salvo.
> Captura: `capitulos/cap7.png` na pasta de rascunho da sessão (1600×900).

**«O centro», a sala do Juiz.** Nada construído e nada escavado (§9): uma **concha lisa sem quina nem junta**, em que o chão sobe em curva e vira
parede (em planta, um trecho reto no meio, porque a marca enorme não pode dobrar com a parede, e curvas dos lados que voltam para trás de quem
entra), alta de perder de vista. **Uma luz só, a do poço**, que cai de muito alto num disco branco no chão, com a poeira só dentro do feixe. Na
parede, as **duas marcas do Juiz**, CONFIRMADO e BOATO, com uns 4 m de desenho (o painel tem 9 m: os símbolos ocupam menos da metade da célula),
feitas com a **frase acendível de verdade** (`makeBurnLine`): BOATO apagado no sulco marfim fosco; CONFIRMADO aceso no dourado da escrita (a voz
dele é a marca que acende; escolhi CONFIRMADO porque foi a primeira coisa que ele talhou, B2; no jogo, qual acende é do final). Nenhum corpo,
nenhum rosto, nenhum movimento além da luz (§10.1). Acima de cada marca, uma fuligem larga e macia (as vezes que ela acendeu; de longe quase não
se vê, só onde a luz pega). No chão, uma **trilha mais clara**, gasta pelos pés de todos os que vieram antes, da entrada até a luz (o único sinal
de gente no centro). **Paleta** (`PALETTE_CAP7`, 25 = 8 cinzas + 17): sem pedra; oito degraus de cinza até o branco do poço. **Para depois:** a
cena das sete linhas passando diante dele (F7) pede animação (uma linha dourada que corre pela parede e assenta); não fiz no quadro. Ideia
guardada e **não** usada, com risco: a sala do centro como o avesso do dado (as faces com os pontos como côncavos lisos enormes) entregaria de
graça a ideia que o final secreto pede que o jogador tenha sozinho (G3). **Não testado:** celular.

**O Juiz como personagem (quadro de teste, `?vitrine=juiz`, `src/scene/rooms/juiz.ts`; capturas em `juiz/` na pasta de rascunho).** Para ele não
ser uma voz que vem do nada, ganhou **um lugar**: uma **cátedra** (o assento de tribunal), alta demais para gente (degraus de 1 m, o assento a
5,6 m), **vazia**, da mesma pedra lisa da concha e sem junta nenhuma (o chão que subiu nesta forma: continua "nada construído"); o espaldar é
uma **estela de topo redondo** (a pedra da lei, onde a primeira sentença foi talhada). Escolhi a cátedra e não uma lápide solta porque o
assento vazio é um corpo que falta: lê "há alguém aqui" à primeira vista, coisa que uma estela sozinha não diz, e é a forma do ofício dele
(julgar); a estela no espaldar guarda o lado da lápide e da lei. As duas marcas ficam **na frente dos braços**, CONFIRMADO à esquerda e BOATO à
direita (as duas mãos de quem julga), com a fuligem de todas as vezes subindo por cima, só até o topo do braço. Nada é cúbico, nada tem pontos:
a cátedra não pode lembrar um dado (G3). **Respira:** a cada 9 s o assento vazio se enche devagar de uma luz **marfim** e o losango da boca clareia
(inspira 3,6 s, segura, expira 3,6 s); no fim do sopro, um pouco de pó sobe da borda do assento. Marfim, frio e lento, de propósito: o pulso
laranja num soquete é "acendível" na gramática do jogo, e isto não pode se confundir com aquilo. **Fala:** a boca sem rosto é um **losango
talhado** no espaldar, logo acima do assento (o mesmo losango que, pequeno, abre as frases da Casa: ele é a origem dessa escrita; sem ponto no
meio, que leria como olho). Quando ele fala, o losango acende em dourado, a luz sobe por uma haste, abre-se para os dois lados num risco talhado
e a linha é **talhada ao vivo** em cima dele, símbolo a símbolo (a frase acendível de sempre, `makeBurnLine`, a 0,34 s por símbolo, mais pesada
que o fogo do jogador), com um ponto de luz que talha na ponta e o pó da pedra caindo dela; depois a luz assenta, apaga **sem** a fuligem do erro
(aquela é a Casa recusando) e a pedra se fecha: ele fala sempre do mesmo lugar. A linha do quadro (`voce acender casa boato`, a 1ª da acusação)
é provisória; o texto é do `narrador`. **Os outros:** três ecos de pontos (`ecos.ts`) em volta do lugar do acusado, virados para a cátedra, de
cabeça baixa no silêncio, erguem a cabeça quando ele fala, cada um no seu tempo (um de pé, um ajoelhado, um com o caderno); o Escrivão, longe,
numa mureta alta da concha (8,6 m), debruçada como no Poço e de cabeça baixa: não olha para ele (no cap. 7 o desgaste do manto quase não se vê de
longe; pus só um pouco de pó de giz caindo da barra). Para as capturas: `__juiz = { speak, breath }` congela o momento. **Riscos e notas:** o
olho junta as duas marcas e o losango numa fileira; no quadro lê como trono, não como rosto, mas vale reconferir quando a sala for feita. O
pontinho gasto do marfim vira um ponto vermelho dentro do glifo aceso na paleta do cap. 7 (a paleta não tem marrom). De passagem, os ecos não
cintilavam (o relógio do shader era uma cópia): corrigido em `ecos.ts` com `share`. **Não testado:** desempenho medido no celular (só abri uma
vez a 844×390 com toque: roda).
