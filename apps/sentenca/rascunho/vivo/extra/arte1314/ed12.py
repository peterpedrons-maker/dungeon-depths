R='/home/user/dungeon-depths/apps/sentenca/src/scene/'
def edita(p,rs):
    s=open(p).read()
    for x in rs:
        a,b=x[:2]; n=x[2] if len(x)>2 else 1
        assert s.count(a)==n,(s.count(a),a[:100])
        s=s.replace(a,b)
    open(p,'w').write(s)
edita(R+'abismoMuro.ts',[
("export const MURO = { z: -5.5,","export const MURO = { z: -6.4,"),
("const CURVA = -1.5; //","const CURVA = MURO.z + 4; //"),
("ss(-3.7, -2.7, a) * (1 - ss(2.7, 3.7, a))","ss(-4.4, -3.4, a) * (1 - ss(2.1, 3.1, a))"),
("[-3.5 + 1.3 * noise3(j * 0.9, 0, 3, 5) + Math.max(0, hm - 3) * 0.7, 3.5 - 1.2 * noise3(j * 0.8, 4, 1, 6) - Math.max(0, hm - 2.6) * 0.8]","[-4.2 + 1.4 * noise3(j * 0.9, 0, 3, 5) + Math.max(0, hm - 3) * 0.7, 3.0 - 0.9 * noise3(j * 0.8, 4, 1, 6) - Math.max(0, hm - 2.6) * 0.8]"),
])
edita(R+'rooms/c5abismo.ts',[
("const perto14 = () => ctx.player.pos.x > 5 && ctx.player.pos.x < 18.8;","const perto14 = () => ctx.player.pos.x > 5 && ctx.player.pos.x < 18.8 && ctx.feetY() < 4; // (lá em cima, na boca, o `x` é o mesmo)"),
("startYaw: 0,","startYaw: -0.08,"),
])
edita(R+'rooms/c5abismoCena.ts',[
("  const [S0, S1] = [C.giz, C.risco[1]];","  const S0 = LINHA.reduce((a, b) => (Math.abs(b.p.z - MURO.z) < Math.abs(a.p.z - MURO.z) && b.s < 14 ? b : a)).s;\n  const S1 = C.risco[1];"),
("anel.position.copy(q.p).addScaledVector(q.lat, -0.03);","anel.position.copy(q.p).addScaledVector(q.lat, -0.03);\n        anel.rotation.y = q.giro - Math.PI / 2;\n        // (visto da boca ele vai ficando de lado: o giz estica o ZERO no sentido da parede, e ele continua redondo para quem olha)\n        anel.scale.x = 1 + 1.3 * Math.min(1, ate * 1.6);"),
])
s=open(R+'rooms/c5abismoCena.ts').read()
import re
i=s.index("        anel.rotation.set(0, q.giro"); j=s.index("\n",i)
s=s[:i]+"        roda.rotation.z = (-ate * (S1 - S0)) / 0.4; // (rola na ponta da linha)"+s[j:]
s=s.replace("  const anel = anelDeGiz(GIZ);\n","  const roda = anelDeGiz(GIZ);\n  const anel = new THREE.Group();\n  anel.add(roda);\n  roda.userData.noCollide = roda.userData.noPlan = roda.userData.noShadow = true;\n")
open(R+'rooms/c5abismoCena.ts','w').write(s)
# o risco, fino, com os fios do corpo compridos
p=R+'rooms/contador.ts'
s=open(p).read(); i=s.index("export function linhaDeGiz"); h,t=s[:i],s[i:]
def r(a,b):
    global t
    assert t.count(a)==1,(t.count(a),a); t=t.replace(a,b)
r("const R = 3 + 2 * aperta;","const R = 1.5 + 1.5 * aperta;")
r("[-0.62, -0.4, -0.2, 0.16, 0.42].map((d, i) => ({ d, ate: 0.9 + i * 0.5 + hash(i, 3) * 0.5, s: i * 9.7 }))","[-0.42, -0.2, 0.14, 0.32].map((d, i) => ({ d, ate: 1.6 + ((i * 2) % 5) * 0.8 + hash(i, 3) * 0.5, s: i * 9.7 }))")
r("(1 - k) ** 2.2","(1 - k) ** 1.7")
r("< 0.04 ? 0.5 : 1)","< 0.05 ? 0.3 : 1)")
open(p,'w').write(h+t)
s=open(R+'abismo.ts').read()
a="(i < 4 ? min(0.8, f7.w * 0.008) :"
assert a in s
s=s.replace(a,"(i < 4 ? min(0.8, f7.w * 0.008) * (1.0 - smoothstep(5.0, 10.0, length(F))) :")
open(R+'abismo.ts','w').write(s)
