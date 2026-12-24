p='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/c5quasesemsomArte.ts'
s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(a[:80],s.count(a)); s=s.replace(a,b)
r("cor += uFrio * fio * onde * 0.2 *","// (nunca onde o reflexo da linha aparece: nada passa em cima das palavras)\n          float longe = max(smoothstep(1.4, 0.2, vP.x), max(smoothstep(-17.2, -18.4, vP.z), smoothstep(-6.8, -5.6, vP.z)));\n          cor += uFrio * fio * onde * longe * 0.2 *")
r("vec4(cor * veu * 2.4 * uDimA + vec3(0.0), veu)","vec4(cor * veu * mix(2.4, 1.35, smoothstep(0.35, 0.9, ci)) * uDimA, veu)")
open(p,'w').write(s)
p='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/c5quasesemsom.ts'
s=open(p).read()
s=s.replace("{ tom: 1.25, liso: 0.5 }","{ tom: 1.8, liso: 0.4 }")
open(p,'w').write(s)
