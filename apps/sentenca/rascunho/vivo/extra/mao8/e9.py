p='/home/user/dungeon-depths/apps/sentenca/docs/cap7/arte.md'
s=open(p).read()
s=s.replace("que acaba aos 3,1 m numa mureta com ela atrás","que acaba aos 2,1 m numa mureta com ela atrás, ao alcance do braço dela")
assert s.count("A mureta tem beiral de três degraus e a sombra dele")==1
s=s.replace("A mureta tem beiral de três degraus e a sombra dele","A mureta tem um beiral fino (sai 5 cm, 10 cm de alto) e a sombra dele")
a=s.index("**A mão dela** (`rooms/maoDela.ts`)")
b=len(s)-1
s=s[:a]+"""**A mão dela** (`rooms/maoDela.ts`). É o corpo aprovado inteiro (`scribeRig.ts`), sem peça nenhuma a mais e sem nada que estique: corre até à casa, dobra a cintura sobre o beiral, o ombro direito desce, a outra
mão segura-se no alto da mureta, e o braço chega à pedra porque ela está ao alcance dele. (A 1ª versão tinha a mureta a 3,1 m e uma manga solta que se esticava até lá; o Pedro reprovou-a, com razão.)

| medida | valor | de onde vem |
|---|---|---|
| ombro–cotovelo, cotovelo–punho, punho–pontas | 27,8 cm, 26,7 cm, cerca de 26 cm | do `escrivao.glb` |
| ombro, de pé e debruçado (acima do chão dele) | 1,38 m; de 0,99 m (pontos) a 0,75 m (o mais baixo) | medido na pose |
| alto da mureta (`SALA.mureta.y`) | 2,10 m | o ombro debruçado menos o braço, com o cotovelo dobrado, dá o giz a 1,62–1,79 m |
| chão dele | 1,35 m: `CINTURA` = 0,75 m abaixo do alto | a mureta dá-lhe pela cintura |
| meio do corpo | `RECUO` = 0,33 m atrás da face da parede | a barriga encosta à pedra |
| mureta e beiral | 17 cm de espessura; `BEIRAL` = 5 cm para fora, `GROSSO` = 10 cm de alto | o braço desce por fora, sem tocar a moldura da casa |

O corpo fica 42 cm à direita da casa: vê-se a cara, o braço e a mão, e a frase fica livre. Abaixo de 1,68 m (`ALCANCE`; a fila de baixo) ele não chega: debruça-se até ao limite, faz o gesto no ar, o giz do jogador não sai
da mão dele, e a palavra apaga-se. A mão pára à flor da pedra (medida nos pontos dela, em cada quadro). A luva é a mesma, com mais luz só nesta sala. O giz dela fica pousado no beiral enquanto a mão desce. Os cinco dedos
abrem-se um de cada vez: nesta cópia do corpo cada um tem os seus ossos (`makeScribeRig({ dedos: true })`); a forma da mão não muda. A pose ganhou campos opcionais (`curva`, `tomba`, `parapeito`, `punho`, `cotovelo`,
`cadaDedo`, `direto`; `scribe.ts`), que mais nenhuma sala usa. Enquanto ela o segura, o giz do jogador sai do canto da tela (`Room.gizFora`). Fica na pedra uma mancha clara."""+s[b:]
open(p,'w').write(s)
