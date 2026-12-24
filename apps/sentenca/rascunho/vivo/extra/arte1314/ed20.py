R='/home/user/dungeon-depths/apps/sentenca/src/scene/'
def edita(p,rs):
    s=open(p).read()
    for a,b in rs:
        assert s.count(a)==1,(s.count(a),a[:100])
        s=s.replace(a,b)
    open(p,'w').write(s)
edita(R+'abismoCalhas.ts',[
("[0.28, 0.05, CLARA * 1.15], [0.42, 0.05, CLARA * 1.15], [0.45, 0.01, CLARA], [0.45, -0.19, 1.35], [0.4, -0.25, 0.42], [0.16, -0.32, 0.3], [-0.08, -0.33, 0],",
 "[0.28, 0.09, CLARA * 1.15], [0.42, 0.09, CLARA * 1.15], [0.45, 0.05, CLARA], [0.45, -0.24, 2.0], [0.41, -0.29, 0.42], [0.16, -0.33, 0.3], [-0.08, -0.34, 0],"),
("quad(I[i], I[j], S[j], S[i], 0.25);","quad(I[i], I[j], S[j], S[i], 0.9);"),
("k * [0.2, 0.42, 1.25, 0.75][i]","k * [0.34, 0.6, 1.2, 0.85][i]"),
])
edita(R+'abismo.ts',[
("          diffuseColor.rgb *= 1.0 + 0.75 * claraA;\n","          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.3, 0.55, 0.15))) * vec3(1.0, 0.98, 0.94), 0.75 * claraA) * (1.0 + 0.8 * claraA); // (e menos violeta: o roxo vivo é só DELA)\n"),
])
