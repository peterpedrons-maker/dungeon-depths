p='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/maoDela.ts'
s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
r("const LONGO = 0.2;","const LONGO = 0.27;\nconst NO_PUNHO = 0.1; // (m) do bico ao meio do punho: o resto, com a tira vermelha, sai do outro lado da mão")
r("addScaledVector(GIZ, LONGO / 2).add(mao)","addScaledVector(GIZ, NO_PUNHO).add(mao)")
r("addScaledVector(lado, -LONGO / 2)","addScaledVector(lado, -NO_PUNHO)")
open(p,'w').write(s)
