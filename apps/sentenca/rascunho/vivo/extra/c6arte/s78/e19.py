import sys; sys.path.insert(0,'/tmp/claude-0/s/744101831698/scratchpad/c6arte')
from ed import ed
R='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/'
ed(R+'c6letramiudaArte.ts',[
("    de(x0 + EIXO.d - RODA, EIXO.y - RODA, x0 + EIXO.d + RODA, EIXO.y + RODA),","    de(x0, EIXO.y - RODA, x0 + EIXO.d + RODA, EIXO.y + RODA), // (até à parede do fundo: atrás das rodas não há onde ele fique)"),
])
