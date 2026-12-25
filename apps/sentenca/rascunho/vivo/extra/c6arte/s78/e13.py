import sys; sys.path.insert(0,'/tmp/claude-0/s/744101831698/scratchpad/c6arte')
from ed import ed
R='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/'
ed(R+'c6fundoArte.ts',[
("  const vs = [0, 0.04,","  const vs = !fina ? [0, 0.05, 0.14, 0.24, 0.34, 0.44, 0.54, 0.64, 0.74, 0.84, 0.92, 0.97, 1] : [0, 0.04,"),
("cava = 0.062) {","cava = 0.062, fina = false) {"),
("lencol(L, h, Math.min(w, d), seed, liso);","lencol(L, h, Math.min(w, d), seed, liso, undefined, l.id in uso); // (as dos dois, com mais fileiras: a parte plana acaba a meio da altura)"),
])
