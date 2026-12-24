R='/home/user/dungeon-depths/apps/sentenca/src/scene/'
def edita(p,rs):
    s=open(p).read()
    for a,b in rs:
        assert s.count(a)==1,(s.count(a),a[:100])
        s=s.replace(a,b)
    open(p,'w').write(s)
edita(R+'abismo.ts',[
("          // A QUEDA: uma linha de luz fria em pé\n","""          // (a beira clara das calhas do dado, vista da beira a 30 m, fica com dois pontos de largura e a névoa a apaga: de longe ela é mais clara)
          float claraA = smoothstep(2.2, 2.9, vColor.r / max(uFrio.r, 0.001) * uFrio.r) * smoothstep(13.0, 27.0, length(vAbE - vAb));
          diffuseColor.rgb *= 1.0 + 0.75 * claraA;
          // A QUEDA: uma linha de luz fria em pé
"""),
("          outgoingLight *= mix(1.0, 0.40 * (1.0 - exp(-lQ / 0.40)) / lQ, q);","          float tQ = 0.40 + 0.35 * smoothstep(2.2, 2.9, vColor.r) * smoothstep(13.0, 27.0, length(vAbE - vAb));\n          outgoingLight *= mix(1.0, tQ * (1.0 - exp(-lQ / tQ)) / lQ, q);"),
])
s=open(R+'abismo.ts').read(); s=s.replace("vColor.r / max(uFrio.r, 0.001) * uFrio.r","vColor.r"); open(R+'abismo.ts','w').write(s)
