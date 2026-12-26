p='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/maoDela.ts'
s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
r("const ALCANCE = 1.4; // (m, do chão dele) o mais baixo a que o giz chega na mão dela","const ALCANCE = 0.42; // (m, abaixo do alto da mureta) até onde ela apaga; mais para baixo não chega, e não faz de conta")
r("longe = p.y < ALCANCE;","longe = p.y < L.topo - ALCANCE;")
r("Math.max(p.y, ALCANCE)","Math.max(p.y, L.topo - ALCANCE)")
open(p,'w').write(s)
