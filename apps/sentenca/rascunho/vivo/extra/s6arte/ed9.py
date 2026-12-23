exec(open('/tmp/claude-0/s/744101831698/scratchpad/s6arte/ed2.py').read().split("ed(A,[")[0])
ed(A,[
("    sh.uniforms.uFonte = { value: FONTE };\n","    sh.uniforms.uFonte = { value: FONTE };\n    sh.uniforms.uGiro = GIRO;\n    // (a sala é girada no mundo: a posição volta para as coordenadas dela)\n    sh.vertexShader = sh.vertexShader\n      .replace('uniform vec3 uOrig;', 'uniform vec3 uOrig; uniform mat3 uGiro;')\n      .replace('vP5 = (modelMatrix * vec4(transformed, 1.0)).xyz - uOrig; vG5 = mat3(modelMatrix) * objectNormal; vE5 = cameraPosition - uOrig;', 'vP5 = uGiro * ((modelMatrix * vec4(transformed, 1.0)).xyz - uOrig); vG5 = uGiro * (mat3(modelMatrix) * objectNormal); vE5 = uGiro * (cameraPosition - uOrig);');\n"),
("const f1 = (v: number)","const GIRO = { value: new THREE.Matrix3() }; // (do mundo para a sala)\nconst f1 = (v: number)"),
("  return { boxes };\n","  const inv = new THREE.Matrix4();\n  return {\n    boxes,\n    anda: () => void GIRO.value.setFromMatrix4(inv.copy(kit.group.matrixWorld).invert()),\n  };\n"),
("      .replace(\n        '#include <opaque_fragment>',","      // (a luz de verdade é para ele: a pedra em volta já tem a dela)\n      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\\n float so6 = mix(1.0, 0.25, smoothstep(0.0, 4.0, vP5.x)); reflectedLight.directDiffuse *= so6;')\n      .replace(\n        '#include <opaque_fragment>',"),
("const fria = kit.light(6.7, 7.3, -7.0, 0xd4d0ea, 80);","const fria = kit.light(6.7, 6.6, -7.8, 0xd4d0ea, 60);"),
("[0.3, 0], [0.08, -0.02], [-0.08, -0.07], [-0.26, -0.17], [-0.55, -0.32], [-1.0, -0.56], [-1.8, -1.0], [-3.2, -1.75]];","[0.25, 0], ...BEIRA];"),
("      return [x, M.marg.y + y + (j > 5 ? w * 0.12 : 0),","      return [x, M.marg.y + y + (j > 5 ? w * 0.1 : 0),"),
("export function arteAguaParada(","// a beira da margem: [quanto antes da água (negativo: já nela), quanto desce]\nconst BEIRA: [number, number][] = [[0, -0.012], [-0.22, -0.045], [-0.5, -0.11], [-0.85, -0.21], [-1.25, -0.35], [-1.9, -0.65], [-3.2, -1.4]];\nexport function yBeira(d: number) {\n  for (let i = 1; i < BEIRA.length; i++) if (d >= BEIRA[i][0]) return mix(BEIRA[i - 1][1], BEIRA[i][1], Math.min(1, (d - BEIRA[i - 1][0]) / (BEIRA[i][0] - BEIRA[i - 1][0])));\n  return -9;\n}\n\nexport function arteAguaParada("),
("Math.min(E.zLow, M.marg.z1 - d)]","Math.min(E.zLow, M.marg.z1 - d)]"),
])
ed(B,[
("boxes.push(...arteAguaParada(kit, M, ROCHA, POLIDA).boxes);","const arte = arteAguaParada(kit, M, ROCHA, POLIDA);\n  boxes.push(...arte.boxes);"),
("      andaLuz5(U, kit, t);\n","      andaLuz5(U, kit, t);\n      arte.anda();\n"),
("dieFloor: (x, z) => (naAgua(x, z) ? -0.9 : groundY(x, z)),","dieFloor: (x, z) => (naAgua(x, z) ? (z < SAC.z0 ? Math.max(-0.9, MARG.y + yBeira(MARG.z1 - z)) : -0.9) : groundY(x, z)),"),
("import { arteAguaParada, POCA_DE_LUZ, rocha6, type Medidas6 }","import { arteAguaParada, POCA_DE_LUZ, rocha6, yBeira, type Medidas6 }"),
])
