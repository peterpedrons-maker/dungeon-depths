import sys; sys.path.insert(0,'/tmp/claude-0/s/744101831698/scratchpad/c6arte')
from ed import ed
R='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/'
p=R+'c6vistacansada.ts'
ed(p,[
("import * as THREE from 'three';\n","import * as THREE from 'three';\nimport { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';\n"),
("  const fogosB = SALA.fogos.map((f) => makeBrazier(kit, ctx, f.p[0], f.p[1], f.aceso, 1, 0, 0.01, 0.55));","""  const fogosB = SALA.fogos.map((f) => {
    const n = kit.group.children.length;
    const b = makeBrazier(kit, ctx, f.p[0], f.p[1], f.aceso, 1, 0, 0.01, 0.55);
    const meus = kit.group.children.slice(n);
    // (as cinco brasas, num desenho só; e o lugar do braseiro, para o corte: o modelo dele chega depois)
    const brasas = meus.filter((o) => (o as THREE.Mesh).geometry?.type === 'DodecahedronGeometry') as THREE.Mesh[];
    if (brasas.length) {
      const g = mergeGeometries(brasas.map((o) => (o.updateMatrix(), o.geometry.clone().applyMatrix4(o.matrix))));
      for (const o of brasas.slice(1)) kit.group.remove(o);
      brasas[0].geometry = g;
      brasas[0].position.set(0, 0, 0);
    }
    for (const o of meus) o.userData.corte = new THREE.Box3(V(f.p[0] - 0.5, 0, f.p[1] - 0.5), V(f.p[0] + 0.5, 2.4, f.p[1] + 0.5));
    return b;
  });"""),
("    const cal = som.cal(null);\n","    const cal = som.cal(null);\n    const tracos: THREE.BufferGeometry[] = [];\n"),
("            const m = solto(new THREE.Mesh(new THREE.PlaneGeometry(b - a, 0.045).rotateY(-Math.PI / 2), cal));\n            m.position.set(X1 - 0.07, y, (a + b) / 2);\n            m.renderOrder = 2;\n","            tracos.push(new THREE.PlaneGeometry(b - a, 0.045).rotateY(-Math.PI / 2).translate(X1 - 0.07, y, (a + b) / 2));\n"),
("          a = c < 0 ? b : col(c) + C12.falha / 2;\n        }\n      }\n","          a = c < 0 ? b : col(c) + C12.falha / 2;\n        }\n      }\n    solto(new THREE.Mesh(mergeGeometries(tracos), cal)).renderOrder = 2;\n"),
("    g.userData.noPlan = true;\n    kit.group.add(g);\n    kit.surfaces.push(m);","    g.userData.noPlan = true;\n    g.userData.corte = new THREE.Box3(V(Math.min(...p.map((q) => q[0])), 0, Math.min(...p.map((q) => q[1]))), V(Math.max(...p.map((q) => q[2])), SALA.biomboAlto, Math.max(...p.map((q) => q[3]))));\n    kit.group.add(g);\n    kit.surfaces.push(m);"),
("  const tampas = furos.map((_, g) =>\n    Array.from({ length: 9 }, (_, k) => {\n      const p = furoP(g, k);\n      const f = solto(new THREE.Mesh(new THREE.CircleGeometry(LO.furo, 14).rotateY(Math.PI), fundoM));\n      f.position.copy(p).setZ(p.z - 0.004);\n      const t = solto(new THREE.Mesh(tampaG, tampaM));\n      t.position.copy(p).setZ(p.z - 0.02);\n      return t;\n    }),\n  );\n","""  // (dois desenhos: os dezoito furos, e os tampões que estão neles)
  const FUROS = furos.flatMap((_, g) => Array.from({ length: 9 }, (_, k) => furoP(g, k)));
  solto(new THREE.Mesh(mergeGeometries(FUROS.map((p) => new THREE.CircleGeometry(LO.furo, 14).rotateY(Math.PI).translate(p.x, p.y, p.z - 0.004))), fundoM));
  const tampas = solto(new THREE.InstancedMesh(tampaG, tampaM, FUROS.length));
  const poeTampa = (g: number, k: number, on: boolean) => {
    const p = FUROS[g * 9 + k];
    tampas.setMatrixAt(g * 9 + k, on ? new THREE.Matrix4().makeTranslation(p.x, p.y, p.z - 0.02) : new THREE.Matrix4().makeScale(0, 0, 0));
    tampas.instanceMatrix.needsUpdate = true;
  };
  FUROS.forEach((_, i) => poeTampa((i / 9) | 0, i % 9, true));
  tampas.computeBoundingSphere();
"""),
("      tampas[g][k].visible = !furos[g].has(k);\n","      poeTampa(g, k, !furos[g].has(k));\n"),
("  let solved = false;\n  let doorK = 0;\n  const comecaTudo","""  // O CORTE (c6corte.ts): de fora, por cada uma das duas portas, só se desenha o que a janela dela deixa ver
  const altas = (o: THREE.Object3D) => new THREE.Box3().setFromObject(o).getSize(V(0, 0, 0)).y > 6;
  const daS8 = pelaPorta(kit, { eixo: 'z', c: Z0, m: SALA.mundo.entrada.x, y: PAT.y, dir: 1 }, altas);
  const daS10 = pelaPorta(kit, { eixo: 'x', c: X0, m: SALA.mundo.saida.z, y: 0, dir: 1 }, altas);

  let solved = false;
  let doorK = 0;
  const comecaTudo"""),
("      A.anda(kit);","      A.anda(kit);\n      const olho = ctx.aim().o;\n      daS8(olho, ctx.here());\n      daS10(olho, ctx.here());"),
("import { corredor6,","import { pelaPorta } from './c6corte';\nimport { corredor6,"),
])
p=R+'c6malcontado.ts'
ed(p,[
("import { corredor6,","import { pelaPorta } from './c6corte';\nimport { corredor6,"),
("      A.anda(kit);\n","      A.anda(kit);\n      const olho = ctx.aim().o;\n      daS9(olho, ctx.here());\n"),
("  const groundY = (x: number, z: number) => {\n    if (z < PAS.z0","  // O CORTE (c6corte.ts): da s9, pela porta, só o que a janela dela deixa ver\n  const daS9 = pelaPorta(kit, { eixo: 'x', c: X1, m: SALA.mundo.entrada.z, y: PAS.y, dir: -1 }, (o) => o === peso || o === corrente || o === pedras || o === fim || new THREE.Box3().setFromObject(o).getSize(V(0, 0, 0)).y > 6);\n\n  const groundY = (x: number, z: number) => {\n    if (z < PAS.z0"),
])
