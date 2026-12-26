P='/home/user/dungeon-depths/apps/sentenca/docs/cap7/arte.md'
s=open(P).read()
def r(a,b):
    global s
    assert s.count(a)==1,a; s=s.replace(a,b)
r("Fazer quando a sala do Juiz for construída (cap. 7).","Fazer quando a sala do Juiz for construída (cap. 7). **Feita em 26/12, com a leitura das sete linhas («Cadeira Cativa», abaixo).**")
r("**Para os finais:** `concha7`","""*As sete linhas passam pela estela* (pedido do Pedro, 26/12: passavam baixas e soltas, e não se percebia a relação com a cadeira). Cada uma sai da boca por onde ele entrou, sobe pela esquerda, assenta na pedra clara do
espaldar por cima do risco do §210 (`RULE_Y`), acende símbolo a símbolo com o traço de luz de qualquer palavra talhada (`makeWordGlow`), fica inteira acesa, apaga, solta-se a giz e entra na parede do lado. Vem em duas
filas (as primeiras palavras em cima), com símbolos de 2,15 m, iguais nas sete: numa fila só teriam metade do tamanho e não se liam no telefone. No ar é uma fita só, com a fila de baixo à frente.

*A leitura.* A luz por cima da cadeira dá um pulso por símbolo, de força e duração desiguais (por semente), e o losango clareia com ela, como quem lê em silêncio. A força média é a mesma em todas as linhas: nenhuma palavra
pesa mais do que outra, para não ser pista da parede final. Ele não fala (as duas marcas ficam apagadas), os ecos não levantam a cabeça, e a respiração só volta depois de tudo. O código é da sala (`c7juizArte.ts`,
`FilaDaEstela` em `c7escrita.ts`); o quadro do §210 não mudou.

| `TEMPO7` | s | o quê |
|---|---|---|
| `nada` | 2 | na luz, antes da 1ª linha |
| `passo` | 5,9 | de uma linha à seguinte |
| `vem` | 4,4 | da boca à estela |
| `simbolo` | 0,36 | cada símbolo a acender (quatro ou cinco por linha) |
| `inteira` | 1,2 | a linha toda acesa |
| `apaga` | 0,9 | apaga, ainda na pedra |
| `vai` | 3,8 | da estela à parede do lado |
| `abre` / `pensa` | 2,4 / 1,5 | a parede abre-se; o pensamento dele |

Ao todo, cerca de 49 s até a última entrar. A seguinte já vem no ar quando a outra parte. Sair pára tudo onde está, e voltar retoma.

**Para os finais:** `concha7`""")
open(P,'w').write(s)
