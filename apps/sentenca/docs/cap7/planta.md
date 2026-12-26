# Capítulo 7 · «O Veredito» · a planta (26/12)

> Feita com a autorização do Pedro de 26/12 (seguir até o fim sem parar à espera de aprovação; `CLAUDE.md`). Desenhada e conferida por `tools/planta/planta_cap7.py`, que lê
> as dos capítulos 1 a 6 como estão, sem regravar nenhuma: `--checar` faz as conferências; `docs/cap7/planta_cap7.png` é o desenho.

## 1. A ideia em uma frase

**Para chegar à luz do primeiro dia é preciso virar-lhe as costas.** A porta do último altar dá para a coluna de luz do Poço, que o jogador não vê desde o capítulo 4. Ela
continua para baixo por um furo redondo no chão, onde ninguém cabe. O caminho desce no sentido contrário, dá meia volta e chega por baixo: a sala do Juiz está
exatamente sob a sala em que ele acordou, 194 m abaixo.

## 2. As três salas

| sala | caixa · chão | o que acontece |
|---|---|---|
| 1 · a descida | patamar 12,3 × 13 · -145; a ida, 59 m; a meia volta · -173,9; a volta, 41 m, até -194 | o Contador conta os passos e para; o Escrivão em cima, na mureta; a Casa se lembra de si, em seis trechos, e na volta se desfaz em frase; o branco; o escuro |
| 2 · o Juiz | a garganta plana, 16 m, e a concha, 46 × 24 · -194, 46 de altura | a concha já aprovada (`?ir=juiz`, `DESIGN.md` §210), com a luz do Poço no meio; as sete linhas passam; os três mudos; por fim a parede do oeste se abre |
| 3 · a parede lisa | 14 × 12 · -194, 10 de altura | `voce condenado`, o quadro vazio e o espaço embaixo; o Escrivão numa mureta logo acima, ao alcance da mão; os quatro finais |

## 3. O que se vê de onde

1. **Do patamar:** a luz ao lado, larga, por onde não se passa.
2. **Descendo a ida:** só o que está à frente. Quem olha para trás vê o Escrivão, pequeno, contra a luz (de longe: uma peça de desenho própria, porque o jogo só desenha até 40 m).
3. **Da meia volta:** um ponto de luz no fundo da volta. É a mesma coluna, vista de baixo.
4. **Na sala do Juiz:** a luz no centro e o assento atrás dela.
5. **Na parede lisa:** a parede fica no eixo da luz, a 40 m dela, e a luz entra pelas costas de quem chega. **A sombra do jogador está na parede em que ele vai escrever**, e
   ao lado, mais alta, a de quem está na mureta. Não se explica.

## 4. O orçamento inteiro

| o quê | na planta |
|---|---|
| puzzles, gemas, furos, folhas, perguntas | 0 (os 21 furos e as 21 gemas já estão nos seis capítulos) |
| achados de palavra | 2, na s1, na volta da descida: **PRENDER** (a corrente com a argola) e **LEI** (a pedra de topo redondo), entre as oito coisas que largam a palavra que são (`textos.md` §2) |
| Escrivão | 2: no alto da descida; sobre a parede lisa |
| Contador | 1: conta os passos e para |
| os três mudos (Escrivães 2 a 4) | sentados na sala do Juiz |
| finais | 4: cumprir, absolver, repetir e o secreto (que pede as 21 gemas e a palavra) |
| o que fica aberto | tudo, até a parede: pode-se subir e buscar gemas. Os degraus continuam lá, de escrita. São 134 m a pé, uns 35 s |

## 5. O que o motor precisa

- **Uma chave de teste** (`?cap7=1`, que leva junto a do 6 e a do 5) até o capítulo ficar pronto.
- **A aba do capítulo 7 no mapa** com moldura própria: a sala do Juiz passa 35 m a oeste do resto do mundo. A escala é a mesma (1,231).
- **A luz e o Escrivão vistos de longe** na ida, e o ponto de luz na volta, como peças próprias.
- **O que não se desenha:** cada etapa da descida só mostra a sua parte (a galeria e a concha já se escondem assim em `juizsala.ts`).
- **Não testado:** nada disto está montado. O peso num celular de verdade só se sabe depois.

## 6. As conferências (todas passam)

Nada se cruza com os capítulos 1 a 6, com 1 m de rocha ou mais na altura; a coluna do UM vai livre do Poço ao chão do Juiz, cai no eixo da sala e só atravessa o patamar;
a parede lisa está no eixo da luz; a descida tem 26 graus; os 21 furos continuam 21; a aba nova cabe na escala do mapa.
