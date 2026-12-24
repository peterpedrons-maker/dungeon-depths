p='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/c5quasesemsomArte.ts'
s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(a[:80],s.count(a)); s=s.replace(a,b)
r("vec3 pe = texture2D(uTx, vP.xz / 4.0 + h5(floor(lj)) * 3.0).rgb;","vec3 pe = mix(vec3(0.12, 0.104, 0.175), texture2D(uTx, vP.xz / 4.0 + h5(floor(lj)) * 3.0).rgb, 0.55 * smoothstep(0.3, 0.75, ci));")
r("float fio = 1.0 - smoothstep(0.7, 1.6, abs(n - 0.66)","float fio = 1.0 - smoothstep(0.35, 0.8, abs(n - 0.66)")
r("smoothstep(0.52, 0.72, ru5(vP.xz * 0.33","smoothstep(0.6, 0.78, ru5(vP.xz * 0.33")
r("fio * onde * 0.16 *","fio * onde * 0.2 *")
r("m.arco(leste, C, 0, R, R + 0.55, 25, 0, 0.25, { k: 1.16,","m.arco(leste, C, 0, R, R + 0.55, 25, 0, 0.25, { k: 2.0,")
r("m.arco(leste, C, 0, R - 0.26, R, 25, 0, 0.11, { k: 0.86,","m.arco(leste, C, 0, R - 0.26, R, 25, 0, 0.11, { k: 1.25,")
r("9, 0, 0.3, { k: 1.12,","9, 0, 0.3, { k: 1.5,")
open(p,'w').write(s)
p='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/c5quasesemsom.ts'
s=open(p).read()
s=s.replace("SALA.lanternas.z[n as '0'], 2.7]","SALA.lanternas.z[n as '0'], 2.0]").replace("3.9, -19.1, 4.6]","3.9, -19.1, 3.7]").replace("3.9, -3.6, 4.6]","3.9, -3.6, 3.7]").replace("Z0 + 0.25, 4.6]]","Z0 + 0.25, 3.7]]")
open(p,'w').write(s)
