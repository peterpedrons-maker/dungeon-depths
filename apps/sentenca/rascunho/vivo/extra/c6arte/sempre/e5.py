import sys; sys.path.insert(0,'/tmp/claude-0/s/744101831698/scratchpad/c6arte')
p='/home/user/dungeon-depths/apps/sentenca/docs/cap6/arte.md'
s=open(p).read().rstrip('\n')
s+="""

## O friso de SEMPRE (corredor da s8 para a s9)
Código: `c6sempreArte.ts` (o relevo e a luz); o lugar, a palavra e a colisão, em `c6sempre.ts`. De `c6retratoMural.ts` usam-se as formas e o desenho da luz (só passaram a exportar-se, e a luz ganhou um ângulo fixo opcional).
- **A intenção:** ler-se de relance, no escuro: figuras claras num campo escuro, e nada mais claro do que elas a não ser a palavra.
- **É um pedaço de um friso maior.** A laje está partida nas duas pontas, e a fratura corta quem anda pelo corpo. O chão em que se anda corre de uma ponta à outra.
- **Quem anda é um molde só:** a mesma altura de pedra, a mesma sombra e a mesma luz em todos os quadros. Uma túnica curta e cabelo curto; sem rosto, sem manto, nada na mão.
- **A pedra** tem três cintas talhadas, sempre às mesmas alturas, e perde-as de cima para baixo; o que se solta fica no chão. É um tom mais escura do que a pessoa.
- **O que não mudou:** os quadros, a ordem, as alturas da pedra, a palavra, a laje a 6,5 cm da parede e a caixa do dado. Dentro de cada quadro, a pessoa andou 7 cm para o meio (senão, da última ficava só uma mão).
- **Custo:** 2 desenhos e 6,9 mil triângulos, as duas paredes juntas. De frente, a vista toda tem 158 desenhos e 46 mil triângulos; da s8, 233 desenhos e 33 mil, com as salas ainda na forma simples.
"""
open(p,'w').write(s)
