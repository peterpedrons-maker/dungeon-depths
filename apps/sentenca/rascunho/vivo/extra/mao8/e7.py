B='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/'
p=B+'maoDela.ts'
s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
r("""      if (b) daMao.push(i);
    }
""","""      if (b) daMao.push(i);
    }
    claraALuva(pele);
""")
r("export function elaNaMureta(","""// A LUVA À LUZ: no corpo todo ela é o que há de mais escuro, e aqui é o que se tem de ver. O mesmo desenho e a mesma cor, com mais luz (o mesmo programa de pano: só muda o material dos triângulos dela)
function claraALuva(m: THREE.SkinnedMesh) {
  const g = m.geometry;
  const ix = g.index!;
  const cam = (g.attributes._camada ?? g.attributes._CAMADA) as THREE.BufferAttribute;
  const si = g.attributes.skinIndex;
  const luva = (i: number) => {
    if (cam.getX(i) > -3.5) return false;
    let b: THREE.Object3D | null = m.skeleton.bones[si.getX(i)];
    while (b && !b.name.endsWith('ForeArm')) b = b.parent;
    return !!b;
  };
  const corpo: number[] = [];
  const maos: number[] = [];
  for (let t = 0; t < ix.count; t += 3) {
    const tri = [ix.getX(t), ix.getX(t + 1), ix.getX(t + 2)];
    (tri.every(luva) ? maos : corpo).push(...tri);
  }
  g.setIndex(new THREE.BufferAttribute(new Uint16Array([...corpo, ...maos]), 1));
  g.clearGroups();
  g.addGroup(0, corpo.length, 0);
  g.addGroup(corpo.length, maos.length, 1);
  const a = m.material as THREE.MeshLambertMaterial;
  const b = new THREE.MeshLambertMaterial({ map: a.map, emissive: 0xffffff, emissiveMap: a.emissiveMap, emissiveIntensity: LUVA.propria, side: a.side, fog: a.fog });
  b.color.setScalar(LUVA.luz);
  if (a.defines) b.defines = { ...a.defines };
  b.onBeforeCompile = a.onBeforeCompile;
  b.customProgramCacheKey = a.customProgramCacheKey;
  m.material = [a, b];
}

export function elaNaMureta(""")
r("const GIZ = new THREE.Vector3(0.8","const LUVA = { luz: 2.6, propria: 1.1 };\nconst GIZ = new THREE.Vector3(0.8")
r("CINTURA + 0.055, mix(0.27, 0.2, desce)]","CINTURA + 0.055, mix(0.2, 0.18, desce)]")
open(p,'w').write(s)
p=B+'c7paredeArte.ts'
s=open(p).read()
r("""  cx([x0, Y - 0.06, z0 - MURO - 0.02], [x1, Y, z0 + BEIRAL]);
  cx([x0, Y - GROSSO, z0 - 0.1], [x1, Y - 0.06, z0 + BEIRAL * 0.5]);
""","""  cx([x0, Y - GROSSO, z0 - MURO - 0.02], [x1, Y, z0 + BEIRAL]);
""")
r("em dois degraus","num degrau só")
open(p,'w').write(s)
