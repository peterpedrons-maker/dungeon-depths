p='src/scene/rooms/c5abismo.ts'
s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90])
    s=s.replace(a,b)
r("import { cenaDescida, descida, desvio, noS, riscos } from './c5abismoCena';","import { arteDaDescida } from './c5abismoArte';\nimport { cenaDescida, descida, desvio, noS, riscos } from './c5abismoCena';")
r("  let dentro: boolean | null = null;","  const arte = arteDaDescida(kit, ctx, ab);\n  let dentro: boolean | null = null;")
r("      mostra(ctx.here());\n      const v = calha.indo();\n","      mostra(ctx.here());\n      const v = calha.indo();\n      arte.anda(dt, t, ctx.here(), ab.braseiros.filter((b) => b.lit).length, v);\n")
open(p,'w').write(s)
