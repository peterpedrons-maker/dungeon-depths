p='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/c7paredeArte.ts'
s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
r("export { BEIRAL };","export { BEIRAL, CINTURA, RECUO }; // (as do corpo dela: maoDela.ts)")
r("import { BEIRAL, CINTURA, elaNaMureta }","import { BEIRAL, CINTURA, elaNaMureta, RECUO }")
r("z0 + BEIRAL * 0.5]);\n","z0 + BEIRAL * 0.5]);\n  cx([x0, Y - 0.14, z0 - 0.1], [x1, Y - GROSSO, z0 - 0.002]); // (fecha a junta com a parede das cenas, que acaba um pouco mais abaixo)\n")
open(p,'w').write(s)
