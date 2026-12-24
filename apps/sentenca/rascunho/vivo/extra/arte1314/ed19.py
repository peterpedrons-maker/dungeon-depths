R='/home/user/dungeon-depths/apps/sentenca/src/scene/'
def edita(p,rs):
    s=open(p).read()
    for a,b in rs:
        assert s.count(a)==1,(s.count(a),a[:100])
        s=s.replace(a,b)
    open(p,'w').write(s)
edita(R+'abismoCalhas.ts',[
("[-0.08, 0.27, 2.1], [0.06, 0.27, CLARA], [0.11, 0.22, 0.42], [0.13, 0.0, 0.28], [0.19, -0.1, 0.62], [0.3, -0.1, 0.28], [0.34, 0.0, 1.5],\n  [0.36, 0.05, CLARA * 1.12], [0.42, 0.05, CLARA * 1.12]",
 "[-0.08, 0.25, 0.95], [0.04, 0.25, 1.3], [0.08, 0.2, 0.36], [0.1, 0.0, 0.24], [0.14, -0.1, 0.5], [0.24, -0.1, 0.24], [0.27, 0.0, 1.5],\n  [0.28, 0.05, CLARA * 1.15], [0.42, 0.05, CLARA * 1.15]"),
("e o tom da face que COMEÇA em cada ponto.","e o tom da face que COMEÇA em cada ponto. A beira de fora é a grossa e a clara (é UMA linha que se lê, de frente e de cima); a de dentro fica na meia luz."),
])
edita(R+'abismo.ts',[
("          // A QUEDA: uma linha de luz em pé\n","""          // (a beira clara das calhas do dado, vista da beira a 30 m, fica com dois pontos de largura e a névoa a apaga: de longe ela é mais clara)
          float claraA = smoothstep(2.2, 2.9, vColor.r / max(uFrio.r, 0.001) * uFrio.r) * smoothstep(13.0, 27.0, length(vAbE - vAb));
          diffuseColor.rgb *= 1.0 + 0.75 * claraA;
          // A QUEDA: uma linha de luz em pé
"""),
("          outgoingLight *= mix(1.0, 0.40 * (1.0 - exp(-lQ / 0.40)) / lQ, q);","          float tQ = 0.40 + 0.35 * smoothstep(2.2, 2.9, vColor.r) * smoothstep(13.0, 27.0, length(vAbE - vAb));\n          outgoingLight *= mix(1.0, tQ * (1.0 - exp(-lQ / tQ)) / lQ, q);"),
])
s=open(R+'abismo.ts').read(); s=s.replace("vColor.r / max(uFrio.r, 0.001) * uFrio.r","vColor.r"); open(R+'abismo.ts','w').write(s)
