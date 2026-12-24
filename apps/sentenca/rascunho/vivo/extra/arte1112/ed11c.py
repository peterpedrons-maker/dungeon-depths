f='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/c5quemvemlaArte.ts'
s=open(f).read()
def t(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
t("[-8.72, 2.86, -3.12, 2.4]","[-8.72, 2.86, -3.12, 1.5]")
t("        vec2 h = daCasa(vP5, normalize(vG5));\n","        vec2 h = daCasa(vP5, normalize(vG5));\n        h.x = max(h.x, smoothstep(0.06, 0.2, (diffuseColor.r - diffuseColor.b) / (diffuseColor.r + diffuseColor.b + 0.001))); // (a lã dos tapetes é quente em qualquer luz; a pedra é violeta)\n")
t("* h.y * 2.2 * uLdim; }\\n#include","* h.y * 2.2 * uLdim; float lq = dot(outgoingLight, vec3(0.3, 0.55, 0.15)); outgoingLight = mix(outgoingLight, lq * vec3(1.42, 0.88, 0.74), 0.55 * smoothstep(0.1, 0.3, lq)) * min(1.0, 0.27 / max(lq, 0.001)); }\\n#include") # noqa
t("const FULIGEM = new THREE.MeshLambertMaterial({ color: 0x1c161a, emissive: 0x060405 });","const FULIGEM = segura(new THREE.MeshLambertMaterial({ color: 0x1c161a, emissive: 0x060405 }), 0.045);")
t("color: 0x664638, emissive: 0x0c0807 }","color: 0x70503f, emissive: 0x140e10 }")
# tapetes mais claros
import re
i=s.index("const TAPETES"); j=s.index("];",i)
bl=s[i:j]
def cl(m):
    c=[int(m.group(1)[k:k+2],16) for k in (0,2,4)]
    return "'#%02x%02x%02x'"%tuple(min(255,round(v*1.42)) for v in c)
s=s[:i]+re.sub(r"'#([0-9a-f]{6})'",cl,bl)+s[j:]
t("naCasa(noEscuro(new THREE.MeshLambertMaterial({ map: tx3, alphaTest: 0.5, side: THREE.DoubleSide, emissive: 0x050408 })), U)","naCasa(new THREE.MeshLambertMaterial({ map: tx3, color: 0xffffff, alphaTest: 0.5, side: THREE.DoubleSide, emissive: 0x0c080a }), U)")
t("const C_ = (g: THREE.BufferGeometry, cor: number, k = 1) => {","const C_ = (g: THREE.BufferGeometry, cor: number, k = 1, tinge?: (x: number, y: number, z: number) => number | null) => {")
t("""    q.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: q.attributes.position.count }, () => [c0.r, c0.g, c0.b]).flat(), 3));
""","""    const cs = Array.from({ length: q.attributes.position.count }, () => [c0.r, c0.g, c0.b]);
    if (tinge) for (let i = 0; i < cs.length; i += 3) {
      const p = q.attributes.position;
      const o = tinge((p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3, (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3, (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3);
      if (o !== null) for (const w of [0, 1, 2]) cs[i + w] = c1.set(o).multiplyScalar(k * 1.45).toArray();
    }
    q.setAttribute('color', new THREE.Float32BufferAttribute(cs.flat(), 3));
""")
t("  const c0 = new THREE.Color();\n","  const c0 = new THREE.Color();\n  const c1 = new THREE.Color();\n")
t("    C_(xale, COR.ocre, 1.05);","    C_(xale, COR.la2, 1, (x) => (Math.abs(((x - x0) * 9) % 2) < 0.55 ? COR.osso : null));")
open(f,'w').write(s)
f='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/c5quemvemla.ts'
s=open(f).read()
t("pedraDoLugar(B, PEDRA, LISA, x,","pedraDoLugar(B, PEDRA, BEIRA, x,")
t("  const PEDRA = casaQuente(","  const BEIRA = casaQuente(segura(rocha5(U, { claro: 2.3, brilho: 0.5, sulcos: 0 }), 0.26), U); // (a volta das pedras dos lugares: é ela que as separa da parede)\n  const PEDRA = casaQuente(")
open(f,'w').write(s)
