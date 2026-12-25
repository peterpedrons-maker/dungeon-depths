import sys; sys.path.insert(0,'/tmp/claude-0/s/744101831698/scratchpad/c6arte')
from ed import ed
P='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/c6corrente.ts'
ed(P,[
("import { pelaPortaX, semCostas } from './c6corte';","import { pelaPorta, pelaPortaX, semCostas } from './c6corte';"),
("  const costas = semCostas(kit);\n  const paraLa","  const daMiuda = pelaPorta(kit, { eixo: 'z', c: Z1, m: SALA.mundo.saida.x, y: 0, dir: -1 }, () => false); // (e da s7, para trás)\n  const costas = semCostas(kit);\n  const paraLa"),
("      doRetrato(olho, ctx.here());\n","      doRetrato(olho, ctx.here());\n      daMiuda(olho, ctx.here());\n"),
])
