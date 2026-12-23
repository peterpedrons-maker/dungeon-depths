def ed(f,rs):
    s=open(f).read()
    for a,b in rs:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(f,'w').write(s)
ed('src/scene/rooms/licencaCena.ts',[
("'escPasso', V(s.x, C.y, s.z), 0.75);","'escPasso', V(s.x, C.y, s.z), 1.25);"),
("q, 0.35 + 0.65 * perto(q.x, q.z)); // (o pé e o giz caem juntos)","q, 0.4 + 0.3 * perto(q.x, q.z)); // (o pé e o giz caem juntos, e o giz fica uns 4 dB abaixo: conta-se pelo pé)"),
("C.parede.origin, 0.8 * perto(","C.parede.origin, 0.6 * perto("),
("'c5lajeAbre', V(L.x, C.y + 1, L.z), 0.9)","'c5lajeAbre', V(L.x, C.y + 1, L.z), 0.55)"),
("'c5lajeFecha', V(L.x, C.y + 1, L.z), 0.9)","'c5lajeFecha', V(L.x, C.y + 1, L.z), 0.7)"),
("C.parede.origin.z + C.parede.u.z * giz.a), 0.9)","C.parede.origin.z + C.parede.u.z * giz.a), 1.5)"),
])
