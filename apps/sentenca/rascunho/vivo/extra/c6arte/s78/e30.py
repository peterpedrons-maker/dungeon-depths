import sys; sys.path.insert(0,'/tmp/claude-0/s/744101831698/scratchpad/c6arte')
from ed import ed
B='/home/user/dungeon-depths/apps/sentenca/src/scene/'
R=B+'rooms/'
s=open(R+'c6porumtrizArte.ts').read()
assert s.count("for (const p of pecas) p.g.visible = true;")==1
s=s.replace("for (const p of pecas) p.g.visible = true;","for (const p of pecas) corta(p.g, true);")
a="      g.visible = cruza(k[0], k[1], ex, b[0], b[1]) && cruza(k[2], k[3], ey, b[2], b[3]);"
assert s.count(a)==1
s=s.replace(a,"      corta(g, cruza(k[0], k[1], ex, b[0], b[1]) && cruza(k[2], k[3], ey, b[2], b[3]));")
i=s.index("import "); s=s[:i]+"import { corta } from '../corteSombra';\n"+s[i:]
open(R+'c6porumtrizArte.ts','w').write(s)
ed(B+'scene.ts',[("  renderer.shadowMap.autoUpdate = false;\n","  renderer.shadowMap.autoUpdate = false;\n  sombraDoQueSeCorta(renderer); // (o que uma sala corta do desenho continua a fazer sombra)\n")])
s=open(B+'scene.ts').read()
i=s.index("import "); j=s.index("\n",s.index("from './kit'"))+1
s=s[:j]+"import { sombraDoQueSeCorta } from './corteSombra';\n"+s[j:]
open(B+'scene.ts','w').write(s)
ed(R+'c6letramiuda.ts',[
("  // (a máquina fica sempre: o fogo dela faz sombra, e uma peça escondida deixaria de a fazer na parede que se vê. As lâminas também, que por uma junta da pedra ainda dão um ponto)\n  const daMaquina = (o: THREE.Object3D) => o === moveis || ferros.has(o) || new","  // (as lâminas ficam: têm quase a altura da sala, e por uma junta da pedra ainda davam um ponto)\n  const altas = (o: THREE.Object3D) => new"),
("dir: 1 }, daMaquina);","dir: 1 }, altas);"),("dir: -1 }, daMaquina);","dir: -1 }, altas);"),
("  const ferros = new Set<THREE.Object3D>(); // (as peças das três bacias)\n",""),
("    for (const o of kit.group.children.slice(n)) ferros.add(o);\n",""),
])
