R='/home/user/dungeon-depths/apps/sentenca/src/scene/'
def edita(p,rs):
    s=open(p).read()
    for x in rs:
        a,b=x[:2]; n=x[2] if len(x)>2 else 1
        assert s.count(a)==n,(s.count(a),a[:100])
        s=s.replace(a,b)
    open(p,'w').write(s)
edita(R+'abismo.ts',[
("        outgoingLight.b = mix(outgoingLight.b, min(outgoingLight.b, outgoingLight.g * 0.55), q);\n","        outgoingLight.b = mix(outgoingLight.b, clamp(outgoingLight.b, outgoingLight.r * 0.2, outgoingLight.g * 0.55), q); // (e nem tão sem azul que caia no ouro velho, esverdeado)\n"),
("  const brasas: THREE.MeshLambertMaterial[] = [];\n","  const brasas: THREE.MeshLambertMaterial[] = [];\n  const chamas: THREE.Sprite[] = [];\n"),
("    luzes.push(e);\n","    luzes.push(e);\n    // (a chama do tamanho da bacia: a de uma cesta de ferro, a 20 m, era um ponto)\n    const ch = kit.group.children.slice(antes).find((m) => m instanceof THREE.Sprite && m.center.y === 0) as THREE.Sprite;\n    ch.position.x += 0.12;\n    ch.position.y -= 0.04;\n    chamas.push(ch);\n"),
("        b.update(t);\n        if (b.lit) brasas","        b.update(t);\n        if (b.lit) chamas[i].scale.multiplyScalar(2.3); // (o `update` refaz o tamanho a cada quadro)\n        if (b.lit) brasas"),
])
edita(R+'abismoCalhas.ts',[
("chapa(n.u, n.y, 0.29, -0.4, 0.18, true)","chapa(n.u, n.y, 0.36, -0.47, 0.25, true)"),
("anel(0.1, F), anel(0.13, F - 0.03)","anel(0.09, F), anel(0.125, F - 0.05)"),
("[0.3, 0.62, 1.15, 0.8][i]","[0.2, 0.42, 1.25, 0.75][i]"),
("(I[i], I[j], S[j], S[i], 0.4)","(I[i], I[j], S[j], S[i], 0.25)"),
])
