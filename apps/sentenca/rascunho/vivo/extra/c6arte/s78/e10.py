import sys; sys.path.insert(0,'/tmp/claude-0/s/744101831698/scratchpad/c6arte')
from ed import ed
P='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/c6fundoArte.ts'
ed(P,[
("? -N6.z : N6.x') => /* glsl */","? -N6.z : N6.x', funda = 1) => /* glsl */"),
("* (0.3 + 1.15 * s * s * (3.0 - 2.0 * s))","* mix(0.875, 0.3 + 1.15 * s * s * (3.0 - 2.0 * s), ${n3(funda)})"),
("DOS_DOIS.includes(id) ? PANO(0.5) + DOBRAS","DOS_DOIS.includes(id) ? PANO(0.5, undefined, 0.62) + DOBRAS"),
("(z[1] ? suave(z[1] - 0.45, z[1], y) : 1)","(z[1] ? suave(z[1] - 0.95, z[1], y) : 1)"),
])
