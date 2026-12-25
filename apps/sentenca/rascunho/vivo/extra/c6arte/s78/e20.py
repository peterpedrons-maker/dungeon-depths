import sys; sys.path.insert(0,'/tmp/claude-0/s/744101831698/scratchpad/c6arte')
from ed import ed
R='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/'
ed(R+'c6corrente.ts',[
("      daMiuda(olho, ctx.here());\n      marcasDaMiuda(olho, ctx.here());\n","      daMiuda(olho, false); // (também do corredor do sul, que ainda conta como esta sala; do lado de cá da porta, nada se corta)\n      marcasDaMiuda(olho, false);\n"),
])
