import sys; sys.path.insert(0,'/tmp/claude-0/s/744101831698/scratchpad/c6arte')
from ed import ed
R='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/'
ed(R+'c6letramiuda.ts',[
("  const bacias = new Set<THREE.Object3D>();\n","  const ferros = new Set<THREE.Object3D>(); // (as peças das três bacias)\n"),
(" bacias.add(o);"," ferros.add(o);"),
("|| bacias.has(o)","|| ferros.has(o)"),
])
