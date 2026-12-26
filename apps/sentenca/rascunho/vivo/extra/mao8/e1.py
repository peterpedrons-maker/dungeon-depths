import re
R='/home/user/dungeon-depths/apps/sentenca/'
def ed(p,prs):
    s=open(R+p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,s.count(a),a[:90]); s=s.replace(a,b)
    open(R+p,'w').write(s)
ed('src/scene/scribe.ts',[("  colo?: Colo; // (só o sentado","""  // (cap. 7, a Parede Lisa: ele debruça-se num parapeito e chega com a mão à pedra, por fora; sem isto, tudo como sempre)
  curva?: number; // o quanto o tronco dobra a mais, na cintura (rad)
  tomba?: number; // o ombro direito desce, o esquerdo sobe (rad)
  parapeito?: [number, number]; // o alto dele, e a face de fora, à frente do corpo (m, local): o pano passa por cima, e a manga pende do lado de fora
  punho?: { dedos: [number, number, number]; palma: [number, number, number]; peso: number }; // para onde apontam os dedos e olha a palma da mão direita (local)
  direto?: boolean; // o pulso vai a `holdAt` sem atraso (quem chama já o leva macio)
  cadaDedo?: number[]; // 0..1, do indicador ao mindinho e o polegar (só com `dedos` no corpo)
  colo?: Colo; // (só o sentado""")])
ed('src/scene/scribePano.ts',[
("  banco?: [number, number]; // [altura do assento, a beira da frente dele (z, nas coordenadas dele)], em metros\n  colo?: Colo;","  banco?: [number, number]; // [altura do assento, a beira da frente dele (z, nas coordenadas dele)], em metros\n  parapeito?: [number, number]; // [o alto, a face de fora]\n  colo?: Colo;"),
("press: 1e9, muro: 0 };","press: 1e9, muro: 0, fora: 1e9 };"),
("    O.muro = gy + 0.9;","    O.muro = gy + (c.parapeito ? c.parapeito[0] : 0.9);\n    O.fora = c.parapeito ? c.parapeito[1] : 1e9;"),
("        if (this.onde.banco > -1e8) this.lugar(F, 0.02, chao, 0.02);\n","        if (this.onde.banco > -1e8) this.lugar(F, 0.02, chao, 0.02);\n        this.porForaDoMuro(F, 0.015);\n"),
("      this.colarinho();\n      C.fecha(h, corre);","      this.colarinho();\n      this.porForaDoMuro(C, 0.015);\n      C.fecha(h, corre);"),
("  // lã em cima de pedra: o que encosta quase não escorrega\n","""  // um parapeito que ele passa com o braço: o pano assenta em cima, ou pende da face de fora; nunca fica por dentro da pedra
  private porForaDoMuro(F: Folha, f: number) {
    const { x } = F;
    const { bs, bc, bx, bz, press, muro, fora } = this.onde;
    if (fora > 1e8) return;
    for (let i = F.presas * F.N * 3; i < x.length; i += 3) {
      const sobe = muro + f - x[i + 1];
      if (sobe <= 0) continue;
      const z = (x[i] - bx) * bs + (x[i + 2] - bz) * bc;
      const sai = fora + f - z;
      if (sai <= 0 || z < press) continue;
      if (sobe < sai) {
        x[i + 1] += sobe;
        this.atrito(F, i);
      } else {
        x[i] += sai * bs;
        x[i + 2] += sai * bc;
      }
    }
  }
  // lã em cima de pedra: o que encosta quase não escorrega
"""),
])
ed('src/scene/scribeRig.ts',[
("  dedos: { b: THREE.Bone; q: THREE.Quaternion; eixo: THREE.Vector3; k: number }[];\n}","  dedos: { b: THREE.Bone; q: THREE.Quaternion; eixo: THREE.Vector3; k: number }[];\n  soltos?: { b: THREE.Bone; q: THREE.Quaternion; eixo: THREE.Vector3; k: number }[][]; // (com `dedos`) cada dedo da mão direita, e o polegar\n}"),
("o: { fog?: boolean; wind?: number; colo?: boolean } = {}","o: { fog?: boolean; wind?: number; colo?: boolean; dedos?: boolean } = {}"),
("      giraMundo(b.Spine2, Y, 0.6 * vira);\n","""      giraMundo(b.Spine2, Y, 0.6 * vira);
      if (pose.curva) {
        giraMundo(b.Spine, X, 0.4 * pose.curva);
        giraMundo(b.Spine1, X, 0.35 * pose.curva);
        giraMundo(b.Spine2, X, 0.25 * pose.curva);
      }
      if (pose.tomba) {
        Z.set(Math.sin(gyaw + gQ), 0, Math.cos(gyaw + gQ));
        giraMundo(b.Spine1, Z, 0.5 * pose.tomba);
        giraMundo(b.Spine2, Z, 0.5 * pose.tomba);
      }
"""),
("        _v2.copy(maoD.passo(_v2, 11, dt));\n        // ESCREVER","        if (pose.direto) maoD.poe(_v2);\n        else _v2.copy(maoD.passo(_v2, 11, dt));\n        // ESCREVER"),
("      const mole = 0.42 + 0.05 * ruido(t * 0.3, 71);","""      if (pose.punho) {
        giroMundo(group, _q4);
        viraMao(rig.maos.R, _v1.fromArray(pose.punho.dedos).applyQuaternion(_q4).normalize(), _v2.fromArray(pose.punho.palma).applyQuaternion(_q4).normalize(), pose.punho.peso);
      }
      const mole = 0.42 + 0.05 * ruido(t * 0.3, 71);"""),
("      fecha(rig.maos.L, THREE","      if (pose.cadaDedo && rig.maos.R.soltos) rig.maos.R.soltos.forEach((d, i) => d.forEach((j) => j.b.quaternion.copy(j.q).multiply(_q1.setFromAxisAngle(j.eixo, pose.cadaDedo![i] * j.k))));\n      fecha(rig.maos.L, THREE"),
("        corpoP.banco = pose.banco;","        corpoP.banco = pose.banco;\n        corpoP.parapeito = pose.parapeito;"),
("    const maos = { L: medeMao('Left'), R: medeMao('Right') };\n","    const maos = { L: medeMao('Left'), R: medeMao('Right') };\n    if (o.dedos && corpoM) maos.R.soltos = soltaDedos(corpoM, b);\n"),
("const _q1 = new THREE.Quaternion();","const _q4 = new THREE.Quaternion();\nconst _q1 = new THREE.Quaternion();"),
("// a sombra de contato (uma textura","""// CADA DEDO POR SI (cap. 7, s3: a mão abre-se um dedo de cada vez). No arquivo os quatro dedos vão num osso só, e o polegar com a palma; no modelo são peças soltas. Aqui cada um ganha os seus
// ossos, no mesmo sítio dos do arquivo: a forma e o tamanho não mudam. Só na cópia deste corpo (a geometria é clonada)
function soltaDedos(m: THREE.SkinnedMesh, b: Record<string, THREE.Bone>) {
  const braco = (m.userData.braco as Record<'R', number[][]> | undefined)?.R.map((q) => new THREE.Vector3(q[0], q[1], q[2]));
  if (!braco) return undefined;
  const [O, D, E1, E2] = braco;
  const geo = (m.geometry = m.geometry.clone());
  const cam = (geo.attributes._camada ?? geo.attributes._CAMADA) as THREE.BufferAttribute;
  const mao = b.RightHand;
  const ossos = m.skeleton.bones.slice();
  const inversas = m.skeleton.boneInverses.slice();
  const eixo = new THREE.Vector3().crossVectors(D, E1).normalize();
  const novo = (pai: THREE.Bone, em: THREE.Vector3, k: number) => {
    const n = new THREE.Bone();
    pai.updateWorldMatrix(true, false);
    n.position.copy(em).applyMatrix4(_m.copy(pai.matrixWorld).invert());
    // (o osso nasce com o giro do da mão: o eixo da dobra passa para as coordenadas dele)
    pai.add(n);
    n.updateMatrixWorld(true);
    ossos.push(n);
    inversas.push(n.matrixWorld.clone().invert());
    return { b: n, q: n.quaternion.clone(), eixo: eixo.clone().applyQuaternion(giroMundo(n, new THREE.Quaternion()).invert()), k };
  };
  const em = (a: number, e: number, f: number) => new THREE.Vector3().copy(O).addScaledVector(D, a).addScaledVector(E1, e).addScaledVector(E2, f);
  const LADO = [-0.044, -0.0155, 0.0155, 0.0455];
  const D0 = ossos.length;
  const dedos = LADO.map((f) => {
    const j1 = novo(mao, em(0.672, 0, f), 1.08);
    return [j1, novo(j1.b, em(0.722, 0, f), 1.45)];
  });
  const T0 = ossos.length;
  // (o polegar fecha-se por cima do que a mão segura: roda à volta do comprido da mão, e um pouco para a palma)
  const pol = novo(mao, em(0.575, 0.012, -0.052), 0.95);
  pol.eixo = D.clone().multiplyScalar(-0.85).addScaledVector(eixo, 0.4).normalize().applyQuaternion(giroMundo(pol.b, new THREE.Quaternion()).invert());
  const N = cam.count;
  const si = new Uint16Array(N * 4);
  const sw = new Float32Array(N * 4);
  const v = new THREE.Vector3();
  m.skeleton.update();
  // (as peças: pontos ligados por triângulos; cada dedo é uma)
  const chave = new Map<string, number>();
  const pai = new Int32Array(N);
  const p = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < N; i++) {
    const k = `${p.getX(i).toFixed(4)},${p.getY(i).toFixed(4)},${p.getZ(i).toFixed(4)}`;
    pai[i] = chave.get(k) ?? (chave.set(k, i), i);
  }
  const raiz = (i: number) => {
    while (pai[i] !== i) i = pai[i];
    return i;
  };
  const ix = geo.index!;
  const local: [number, number, number][] = [];
  for (let i = 0; i < N; i++) {
    for (let c = 0; c < 4; c++) {
      si[i * 4 + c] = geo.attributes.skinIndex.getComponent(i, c);
      sw[i * 4 + c] = geo.attributes.skinWeight.getComponent(i, c);
    }
    m.getVertexPosition(i, v).applyMatrix4(m.matrixWorld).sub(O);
    local.push([v.dot(D), v.dot(E1), v.dot(E2)]);
  }
  const daMao = (i: number) => cam.getX(i) < -3.5 && local[i][0] > 0.54 && Math.abs(local[i][2]) < 0.2 && Math.abs(local[i][1]) < 0.1;
  for (let t = 0; t < ix.count; t += 3) {
    const [q, r, s] = [ix.getX(t), ix.getX(t + 1), ix.getX(t + 2)];
    if (!daMao(q) || !daMao(r) || !daMao(s)) continue;
    pai[raiz(r)] = raiz(q);
    pai[raiz(s)] = raiz(q);
  }
  const cx = new Map<number, { a0: number; f: number; n: number }>();
  for (let i = 0; i < N; i++)
    if (daMao(i)) {
      const c = cx.get(raiz(i)) ?? { a0: 9, f: 0, n: 0 };
      c.a0 = Math.min(c.a0, local[i][0]);
      c.f += local[i][2];
      c.n++;
      cx.set(raiz(i), c);
    }
  for (let i = 0; i < N; i++) {
    if (!daMao(i)) continue;
    const c = cx.get(raiz(i))!;
    const f = c.f / c.n;
    let osso = -1;
    let resto = 0;
    if (f < -0.07) osso = T0;
    else if (c.a0 > 0.667) {
      const d = LADO.reduce((m2, l, k) => (Math.abs(l - f) < Math.abs(LADO[m2] - f) ? k : m2), 0);
      osso = D0 + d * 2;
      resto = THREE.MathUtils.clamp((local[i][0] - 0.715) / 0.014, 0, 1);
    }
    if (osso < 0) continue;
    si.set([osso, osso === T0 ? osso : osso + 1, 0, 0], i * 4);
    sw.set([1 - resto, resto, 0, 0], i * 4);
  }
  geo.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4));
  geo.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
  m.bind(new THREE.Skeleton(ossos, inversas), m.bindMatrix);
  return [...dedos, [pol]];
}

// a sombra de contato (uma textura"""),
])
