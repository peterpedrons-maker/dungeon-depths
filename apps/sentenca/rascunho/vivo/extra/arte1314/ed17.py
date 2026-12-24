R='/home/user/dungeon-depths/apps/sentenca/src/scene/'
def edita(p,rs):
    s=open(p).read()
    for x in rs:
        a,b=x[:2]; n=x[2] if len(x)>2 else 1
        assert s.count(a)==n,(s.count(a),a[:100])
        s=s.replace(a,b)
    open(p,'w').write(s)
edita(R+'abismoCalhas.ts',[
("[0.31, -0.1, 0.28], [0.37, 0.0, 1.5],\n  [0.39, 0.05, CLARA * 1.12], [0.46, 0.05, CLARA * 1.12], [0.49, 0.01, CLARA], [0.49, -0.19, 1.35], [0.44, -0.25, 0.42]",
 "[0.3, -0.1, 0.28], [0.34, 0.0, 1.5],\n  [0.36, 0.05, CLARA * 1.12], [0.42, 0.05, CLARA * 1.12], [0.45, 0.01, CLARA], [0.45, -0.19, 1.35], [0.4, -0.25, 0.42]"),
("60 cm de alto, 49 para fora","60 cm de alto, 45 para fora"),
("const F = ponta ? 0.465 : 0.495;","const F = ponta ? 0.485 : 0.475;"),
("[0.4, base], [0.41, base - 0.1]","[0.36, base], [0.37, base - 0.1]"),
("anel(0.125, F - 0.05), at(0, (h0 + h1) / 2, 0.5)","anel(0.125, F - 0.028), at(0, (h0 + h1) / 2, 0.5)"),
])
s=open(R+'abismo.ts').read()
a="          outgoingLight = mix(outgoingLight, lD * vec3(0.94, 0.88, 1.72), 0.92 * (1.0 - smoothstep(0.025, 0.085, lD)));\n        }\n"
assert s.count(a)==1
s=s.replace(a,"        }\n        float lE = max(dot(outgoingLight, vec3(0.3, 0.55, 0.15)), 0.0001);\n        outgoingLight = mix(outgoingLight, lE * vec3(0.94, 0.88, 1.72), 0.92 * (1.0 - smoothstep(0.025, 0.085, lE)));\n")
a="em vez de estourar; e o quase preto, que\n        // no quente caía no vermelho DELE, volta ao violeta)"
assert s.count(a)==1
s=s.replace(a,"em vez de estourar)")
s=s.replace("        float lE = max","        // (o quase preto, que no quente caía no vermelho DELE, volta ao violeta)\n        float lE = max",1)
s=s.replace("multiplyScalar(2.3)","multiplyScalar(2.8)")
open(R+'abismo.ts','w').write(s)
