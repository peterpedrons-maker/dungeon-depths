import sys; sys.path.insert(0,'/tmp/claude-0/s/744101831698/scratchpad/c6arte')
from ed import ed
R='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/'
ed(R+'c6fundoArte.ts',[("PANO(0.5, undefined, 0.62)","PANO(0.5, undefined, 0.85)"),("ex6 *= 0.7 + 0.42 * w;","ex6 *= 0.6 + 0.62 * w;")])
s=open(R+'c6fundo.ts').read()
a=[l for l in s.split('\n') if l.startswith('  const casas = SALA.fila.xs.map')][0]
ed(R+'c6fundo.ts',[(a,a+"\n  const casa6 = emCinza((casas[0].mesh.material as THREE.Material).clone(), 0.95); // (a luz quente do dado na mão pintava as placas de castanho)\n  for (const c of casas) c.mesh.material = casa6;"),
("import { corredor6, noQuadro } from './c6arte';","import { corredor6, emCinza, noQuadro } from './c6arte';")])
