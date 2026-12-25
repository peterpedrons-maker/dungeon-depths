import sys; sys.path.insert(0,'/tmp/claude-0/s/744101831698/scratchpad/c6arte')
from ed import ed
R='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/'
ed(R+'c6letramiuda.ts',[
("  const daCorrente = pelaPorta(","  // (a máquina fica sempre: o fogo dela faz sombra, e uma peça escondida deixaria de a fazer na parede que se vê)\n  const daMaquina = (o: THREE.Object3D) => o === moveis || bacias.has(o);\n  const daCorrente = pelaPorta("),
("y: PAT.y, dir: 1 }, () => false);\n  const doFundo","y: PAT.y, dir: 1 }, daMaquina);\n  const doFundo"),
("y: 0, dir: -1 }, () => false); // (e da s8, para trás)","y: 0, dir: -1 }, daMaquina); // (e da s8, para trás)"),
("  let frias: THREE.Object3D[] = [];","  const bacias = new Set<THREE.Object3D>();\n  let frias: THREE.Object3D[] = [];"),
("    if (!p.fogo) frias.push(","    for (const o of kit.group.children.slice(n)) bacias.add(o);\n    if (!p.fogo) frias.push("),
])
