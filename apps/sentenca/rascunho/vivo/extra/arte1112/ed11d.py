f='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/c5quemvemlaArte.ts'
s=open(f).read()
def t(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
t("min(1.0, h.x * 1.7) * 0.92);\n      }`","min(1.0, h.x * 1.7) * 0.92);\n        outgoingLight *= min(1.0, mix(4.0, 0.33, smoothstep(0.1, 0.4, h.x)) / max(l11, 0.001)); // (na beira do fogo, nada estoura)\n      }`")
t("0.55 * smoothstep(0.1, 0.3, lq)) * min(1.0, 0.27 / max(lq, 0.001));","0.3 * smoothstep(0.1, 0.3, lq)) * min(1.0, 0.25 / max(lq, 0.001));")
t("naCasa(new THREE.MeshLambertMaterial({ map: tx3, color: 0xffffff, alphaTest: 0.5, side: THREE.DoubleSide, emissive: 0x0c080a }), U)","naCasa(noEscuro(new THREE.MeshLambertMaterial({ map: tx3, color: new THREE.Color(1.7, 1.65, 1.7), alphaTest: 0.5, side: THREE.DoubleSide })), U)")
open(f,'w').write(s)
