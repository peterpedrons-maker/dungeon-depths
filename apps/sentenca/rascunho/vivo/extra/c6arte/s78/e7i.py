import sys; sys.path.insert(0,'..')
from ed import ed
P='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/'
ed(P+'c6corte.ts',[
("// a porta em qualquer parede:","// (uma peça que se mexe, ou que só chega depois, corta-se pela caixa que ela nunca passa: `userData.corte`, na sala)\n// a porta em qualquer parede:"),
("    const c = new THREE.Box3().setFromObject(o).applyMatrix4(volta);\n    const perto","    const c = (o.userData.corte as THREE.Box3 | undefined) ?? new THREE.Box3().setFromObject(o).applyMatrix4(volta);\n    const perto"),
])
ed(P+'c6letramiuda.ts',[
("  const movem = new Set<THREE.Object3D>();\n  const solto = <T extends THREE.Object3D>(o: T): T => {\n    o.userData.noPlan = o.userData.noCollide = true;\n    movem.add(o);\n    kit.group.add(o);",
 "  const moveis = new THREE.Group(); // (o que se mexe não sai desta caixa: serve para o desenho visto da s6)\n  moveis.userData.corte = new THREE.Box3(V(mx0 - 0.6, 0.4, mz0 - 0.5), V(mx1 + 0.3, H, Z1 + 2.2));\n  kit.group.add(moveis);\n  const solto = <T extends THREE.Object3D>(o: T): T => {\n    o.userData.noPlan = o.userData.noCollide = true;\n    moveis.add(o);"),
("y: PAT.y, dir: 1 }, (o) => movem.has(o));","y: PAT.y, dir: 1 }, () => false);"),
("    if (!p.fogo) frias.push(","    const caixaDela = new THREE.Box3(V(mx0, MQ.base - 0.1, p.z - 0.2), V(mx1, 2.6, p.z + 1.1));\n    for (const o of kit.group.children.slice(n)) if (!o.children.length && !(o as THREE.Mesh).isMesh) o.userData.corte = caixaDela;\n    if (!p.fogo) frias.push("),
("  for (const g of alav.corpo()) g.traverse(","  for (const g of alav.corpo()) g.userData.corte = new THREE.Box3(V(SALA.alavanca[0] - 1.2, 0, SALA.alavanca[1] - 0.4), V(SALA.alavanca[0] + 1.2, 1.5, SALA.alavanca[1] + 0.4));\n  for (const g of alav.corpo()) g.traverse("),
("        (f.material as THREE.MeshBasicMaterial).opacity = 0.32 * brilho[i];","        (f.material as THREE.MeshBasicMaterial).opacity = 0.32 * brilho[i];\n        f.visible = brilho[i] > 0.01;"),
])
