import sys
R=sys.argv[1]
def ed(p,l):
    s=open(R+p).read()
    for a,b in l:
        assert s.count(a)==1,(p,a[:80],s.count(a)); s=s.replace(a,b)
    open(R+p,'w').write(s)
ed('src/scene/engine/corteporta.ts',[
("// Só para quem está nas salas dos capítulos 5 em diante, e nas que o pedem (`cortaVizinhas`);","// Só para quem está nas salas dos capítulos 4 em diante, e nas que o pedem (`cortaVizinhas`);"),
("const GRAO = 0.8;","const DESDE = 4; // o capítulo a partir do qual o corte vale em todas as salas\nconst ONDA = 0.2; // a ondulação lê o reflexo um pouco ao lado: a folga da janela da água (em meias telas)\nconst GRAO = 0.8;"),
("interface Ficha { o: Peca; g: THREE.BufferGeometry; c: THREE.Vector3; e: THREE.Vector3; v: number; solta: boolean }","// (`r`: em vez da caixa, a esfera que o three já usa para a deixar fora do quadro, das peças que o shader mexe)\ninterface Ficha { o: Peca; g: THREE.BufferGeometry; c: THREE.Vector3; e: THREE.Vector3; r: number; v: number; solta: boolean }"),
("(`agua`: a malha da água; `y`: a altura dela no mundo)","(`malhas`: as superfícies dessa água; `y`: a altura dela no mundo). Diz `false` se nem um canto dela\n// está à vista: não há reflexo a fazer"),
("{ antes: (camera: THREE.Camera, agua: THREE.Object3D, y: number) => void; volta: () => void } = { antes: () => {}, volta: () => {} };","{ antes: (camera: THREE.Camera, malhas: THREE.Mesh[], y: number) => boolean; volta: () => void } = { antes: () => true, volta: () => {} };"),
("readonly rooms: Room[]; readonly portals","readonly scene: THREE.Scene; readonly rooms: Room[]; readonly portals"),
("e: new THREE.Vector3(), v: pos","e: new THREE.Vector3(), r: -1, v: pos"),
("    // (os grãos, a névoa e o mais que o shader leva para longe do lugar, os corpos com ossos e as peças repetidas que mudam de lugar ficam sempre)\n    if (!o.frustumCulled || (o as THREE.Points).isPoints || (o.material as THREE.ShaderMaterial).isShaderMaterial || (o as unknown","    // (os corpos com ossos, as peças repetidas que mudam de lugar e o que nunca sai do quadro ficam sempre)\n    if (!o.frustumCulled || (o as unknown"),
("    if ((o as THREE.Sprite).isSprite) f.e.setScalar(0.75);\n    else {","    if ((o as THREE.Sprite).isSprite) f.e.setScalar(0.75);\n    else if ((o as THREE.Points).isPoints || (o.material as THREE.ShaderMaterial).isShaderMaterial) {\n      // (os grãos, a névoa, as folhas: o shader leva-os para longe do lugar, e a esfera de quem os fez já conta com isso)\n      if (!g.boundingSphere) g.computeBoundingSphere();\n      f.c.copy(g.boundingSphere!.center);\n      f.r = g.boundingSphere!.radius;\n    } else {"),
("  const daSala = (i: number) => {\n    const g = cx.rooms[i].group;\n","  // (`i` < 0: o que não é de sala nenhuma, os corredores e o resto)\n  const daSala = (i: number) => {\n    const g = i < 0 ? cx.scene : cx.rooms[i].group;\n"),
("      g.traverse((o) => {\n        const p = o as Peca;","      const salas = new Set<THREE.Object3D>(i < 0 ? cx.rooms.map((r) => r.group) : []);\n      const junta = (o: THREE.Object3D) => {\n        const p = o as Peca;"),
("        n.push(v && v.g === p.geometry ? v : ficha(p));\n      });","        n.push(v && v.g === p.geometry ? v : ficha(p));\n      };\n      if (i < 0) for (const o of g.children) !salas.has(o) && o.traverse(junta);\n      else g.traverse(junta);"),
("    const extra = (f.o as THREE.Mesh).isMesh ? 0 : GRAO;\n    const raio = (nx: number, ny: number, nz: number) => ","    const extra = (f.o as THREE.Mesh).isMesh && f.r < 0 ? 0 : GRAO;\n    const bola = f.r < 0 ? 0 : f.r * f.o.matrixWorld.getMaxScaleOnAxis() + extra;\n    const raio = (nx: number, ny: number, nz: number) => f.r >= 0 ? bola : "),
("  let livre = false;\n","""  // A JANELA DA ÁGUA: no reflexo só aparece o que se vê por dentro do contorno dela na tela (e, se ela está na sala de lá, por dentro do da porta)
  const pv = new THREE.Matrix4();
  const q4 = new THREE.Vector4();
  const naTela = (cantos: THREE.Vector3[][]) => {
    // (os polígonos cortados rente à câmera; diz o menor retângulo com todos, em meias telas)
    const m = [Infinity, -Infinity, Infinity, -Infinity];
    const poe = (p: THREE.Vector4) => {
      const [x, y] = [p.x / p.w, p.y / p.w];
      m[0] = Math.min(m[0], x);
      m[1] = Math.max(m[1], x);
      m[2] = Math.min(m[2], y);
      m[3] = Math.max(m[3], y);
    };
    const W0 = 0.05;
    for (const face of cantos) {
      const c = face.map((v) => q4.set(v.x, v.y, v.z, 1).applyMatrix4(pv).clone());
      c.forEach((p, i) => {
        const n = c[(i + 1) % c.length];
        if (p.w >= W0) poe(p);
        if (p.w >= W0 !== n.w >= W0) poe(q4.copy(p).lerp(n, (W0 - p.w) / (n.w - p.w)));
      });
    }
    return m;
  };
  const V3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const janelaDaAgua = (camera: THREE.Camera, malhas: THREE.Mesh[], y: number, portas: Passagem[]): Cone | null | 'nada' => {
    pv.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); // (o plano de corte oblíquo só mexe na fundura: aqui não conta)
    const m = naTela(malhas.map((a) => {
      if (!a.geometry.boundingBox) a.geometry.computeBoundingBox();
      caixa.copy(a.geometry.boundingBox!).applyMatrix4(a.matrixWorld);
      const { min, max } = caixa;
      return [V3(min.x - 0.2, y, min.z - 0.2), V3(max.x + 0.2, y, min.z - 0.2), V3(max.x + 0.2, y, max.z + 0.2), V3(min.x - 0.2, y, max.z + 0.2)];
    }));
    for (const p of portas)
      for (const b of p.bocas ?? []) {
        const s = p.a === cx.curRoom ? 1 : -1;
        if (((b.x - olho.x) * b.dx + (b.z - olho.z) * b.dz) * s < 0.6) continue;
        const c = (l: number, h: number) => V3(b.x - b.dz * l, 2 * y - b.y - h, b.z + b.dx * l);
        const [w, h] = [DW + F, DH + DW + F];
        const d = naTela([[c(-w, -F), c(w, -F), c(w, h), c(-w, h)]]);
        m[0] = Math.max(m[0], d[0]);
        m[1] = Math.min(m[1], d[1]);
        m[2] = Math.max(m[2], d[2]);
        m[3] = Math.min(m[3], d[3]);
      }
    if (!(m[1] > m[0] && m[3] > m[2]) || m[0] > 1 || m[1] < -1 || m[2] > 1 || m[3] < -1) return 'nada';
    const e = pv.elements;
    const plano = (l: number, k: number, s: number) => V3(s * (e[l] - k * e[3]), s * (e[4 + l] - k * e[7]), s * (e[8 + l] - k * e[11])).normalize();
    const lados: THREE.Vector3[] = [];
    m.forEach((k, i) => {
      const s = i & 1 ? -1 : 1;
      k -= s * ONDA;
      if (k * s > -1) lados.push(plano(i >> 1, k, s));
    });
    return lados.length ? { nx: 0, nz: 0, d: -1e9, lados } : null;
  };
  let livre = false;
"""),
("  // (`agua`: a câmera é a do espelho dessa água, por baixo dela: a linha de vista é a mesma, dobrada na água)\n  const antes = (camera: THREE.Camera, agua?: THREE.Object3D, y = 0) => {\n    const reflexo = !!agua;","  // (`malhas`: a câmera é a do espelho dessa água, por baixo dela: a linha de vista é a mesma, dobrada na água)\n  const antes = (camera: THREE.Camera, malhas?: THREE.Mesh[], y = 0): boolean => {\n    const reflexo = !!malhas;"),
("    if (!livre) return;\n    const a = cx.curRoom;","    if (!livre) return true;\n    const a = cx.curRoom;"),
("< 5 ? (cx.rooms[a]?.cortaVizinhas","< DESDE ? (cx.rooms[a]?.cortaVizinhas"),
("    if (so && !so.length) return;","    if (so && !so.length) return true;"),
("    if (agua) {\n      let o: THREE.Object3D | null = agua;","    let agua: Cone | null = null;\n    if (malhas) {\n      let o: THREE.Object3D | null = malhas[0];"),
("      if (dela !== a) espelho = y;\n    }\n","""      if (dela !== a) espelho = y;
      if (!so) {
        // (a água de outra sala: vê-se pelas bocas da passagem até ela, se for uma só e tiver bocas)
        const ps = dela === a ? [] : cx.portals.filter((p) => (p.a === a && p.b === dela) || (p.b === a && p.a === dela));
        const j = janelaDaAgua(camera, malhas, y, ps.length === 1 && !ps[0].janela && ps[0].bocas?.length && !naVaranda ? ps : []);
        if (j === 'nada') return false;
        agua = j;
      }
    }
    const fecha = (f: Ficha) => {
      tirou.push({ o: f.o, m: f.o.layers.mask });
      f.o.layers.mask = 0;
    };
    const vale = (f: Ficha) => {
      if (f.solta || !(f.o.layers.mask & 1)) return false;
      const pos = f.o.geometry.attributes.position as THREE.BufferAttribute | undefined;
      if (f.o.geometry !== f.g || (f.r < 0 && pos?.version !== f.v)) f.solta = true; // (a malha refaz-se: a caixa dela já não vale)
      return !f.solta;
    };
    if (agua) {
      const j = [agua];
      for (const f of daSala(-1)) if (vale(f) && fora(f, j)) fecha(f);
      cx.activeRooms.forEach((i) => {
        if (!cx.culledRooms.has(i)) for (const f of daSala(i)) if (vale(f) && fora(f, j)) fecha(f);
      });
    }
"""),
("""        if (f.solta || !(f.o.layers.mask & 1)) continue;
        const pos = f.o.geometry.attributes.position as THREE.BufferAttribute | undefined;
        if (f.o.geometry !== f.g || pos?.version !== f.v) {
          f.solta = true; // (a malha refaz-se: a caixa dela já não vale)
          continue;
        }
        if (!cs.every((k) => fora(f, k))) continue;
        tirou.push({ o: f.o, m: f.o.layers.mask });
        f.o.layers.mask = 0;
""","        if (vale(f) && cs.every((k) => fora(f, k))) fecha(f);\n"),
("tirou.map((t) => t.o);\n  };","tirou.map((t) => t.o);\n    return true;\n  };"),
("(camera, agua, y) => antes(camera, agua, y)","(camera, malhas, y) => antes(camera, malhas, y)"),
])
ed('src/scene/agua.ts',[
("    for (const x of this.malhas) x.visible = false;\n","    if (!corteDoReflexo.antes(cam, this.malhas, this.p.y)) return; // (nada dela à vista: fica o reflexo falso, que ninguém vê)\n    for (const x of this.malhas) x.visible = false;\n"),
("    corteDoReflexo.antes(cam, m, this.p.y);\n",""),
])
ed('src/scene/types.ts',[("antes do capítulo 5: as vizinhas (pelo nome) de que, estando nesta sala, só se desenha o que a porta deixa ver (do 5 em diante são todas)","antes do capítulo 4: as vizinhas (pelo nome) de que, estando nesta sala, só se desenha o que a porta deixa ver (do 4 em diante são todas)")])
ed('src/scene/agua.ts',[("  if (esp || so || CENA)\n    mesh.onBeforeRender","  if (so) mesh.userData.fica = () => mat.uniforms.uHasCube.value < 1; // (a foto dela ainda por tirar ou a aparecer: engine/corteporta.ts não a corta)\n  if (esp || so || CENA)\n    mesh.onBeforeRender")])
ed('src/scene/engine/corteporta.ts',[("      if (f.solta || !(f.o.layers.mask & 1)) return false;","      if (f.solta || !(f.o.layers.mask & 1) || (f.o.userData.fica as (() => boolean) | undefined)?.()) return false;")])
