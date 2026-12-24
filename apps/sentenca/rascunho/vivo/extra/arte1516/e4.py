B='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/'
p=B+'c5cincolinhasArte.ts'
s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:90],s.count(a)); s=s.replace(a,b)
# laje: copos claros, sem vaos pretos
a=s.index("    for (let k = 0; k < 5; k++) { // o vão de cada copo"); b=s.index("  }\n  return m.malha(mat, true);\n}\n// um copo")
s=s[:a]+s[b:]
r("com a prateleira dos copos e um vão preto atrás de cada copo","com a prateleira dos copos")
r("Cada copo é de pedra clara e tem o\n//    vão escuro dele atrás: vazio, lê-se frio e claro; aceso, quente.","Os copos são de pedra clara, bojudos,\n//    contra uma faixa escura e lisa: vazio, o copo se lê frio e claro; aceso, quente.")
r("torno([[0.001, 0], [0.062, 0], [0.06, 0.018], [0.038, 0.03], [0.045, 0.045], [0.1, 0.078], [0.118, 0.125], [0.1, 0.122], [0.075, 0.09], [0.001, 0.08]], 8)","torno([[0.001, 0], [0.08, 0], [0.076, 0.016], [0.052, 0.026], [0.108, 0.05], [0.128, 0.09], [0.126, 0.142], [0.106, 0.14], [0.085, 0.1], [0.001, 0.09]], 10)")
r("k: 0.36, q: 0.001, liso: 0.85, lascas: 0 }","k: 0.2, q: 0.001, liso: 0.95, lascas: 0 }")
r("[BACIAS16[0][0], 3.9, -13.5, 6.6], [BACIAS16[1][0], 3.9, -13.5, 6.6]","[BACIAS16[0][0] + 0.2, 3.7, -12.7, 7.4], [BACIAS16[1][0] - 0.5, 3.7, -12.7, 7.0]")
r("i < 2 ? 2.6 : 1.3)","i < 2 ? 2.6 : 0.6)")
# tímpanos: uv de verdade
r("V(0, 0, 1), 0.4, [[0, 0], [0.2, 0], [0.2, 0.2]], 0.7)","V(0, 0, 1), 0.4, [[0, 0], [0.235 * Math.cos(u), 0.235 * Math.sin(u)], [0.235 * Math.cos(v), 0.235 * Math.sin(v)]], 0.7)")
r("V(1, 0, 0), 0.55, [[0, 0], [0.3, 0], [0.3, 0.3]], 0.6)","V(1, 0, 0), 0.55, [[0, 0.44], [(R / 4) * Math.cos(u), 0.44 + (R / 4) * Math.sin(u)], [(R / 4) * Math.cos(v), 0.44 + (R / 4) * Math.sin(v)]], 0.6)")
r("V(1, 0, 0), 0.55, [[0, 0], [0.6, 0], [0.6, 0.4], [0, 0.4]], 0.6)","V(1, 0, 0), 0.55, [[-r / 4, 0], [r / 4, 0], [r / 4, S / 4], [-r / 4, S / 4]], 0.6)")
# sulco: de longe, uma linha só (sem pontilhar)
r("float b = step(0.66, abs(vV));","float fw = fwidth(vV);\n        float b = mix(smoothstep(0.66 - fw, 0.66 + fw, abs(vV)), 0.34, smoothstep(0.35, 0.9, fw)); // (de longe, uma linha só: não pontilha)")
open(p,'w').write(s)
p=B+'c5cincolinhas.ts'
s=open(p).read()
r("lajes: [1.9, 1.45], brilho: true }","lajes: [1.9, 1.45] }")
r("color: 0xb4aed0, emissive: 0x2c2a3a }","color: 0xc8c2e4, emissive: 0x6a6488 }")
open(p,'w').write(s)
p=B+'c5quasesemsom.ts'
s=open(p).read()
r("      if (ctx.here()) acompanha();\n","      // (de fora, a água só se vê da soleira: mais longe, o reflexo não se desenha)\n      esp.visible = ctx.here() || (ctx.player.pos.z > Z0 - 6 && ctx.player.pos.x > X0 - 6);\n      if (ctx.here()) acompanha();\n")
open(p,'w').write(s)
# tira o ramo do brilho, que ninguém usa mais
p=B+'c5quasesemsomArte.ts'
s=open(p).read()
a=s.index("          ${o.brilho && !baixa"); b=s.index("        }`,\n      )\n      .replace(\n        '#include <opaque_fragment>'")
s=s[:a]+s[b:]
r("  brilho?: boolean; // o chão polido: o risco comprido de cada fogo\n","")
open(p,'w').write(s)
