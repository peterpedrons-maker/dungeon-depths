import sys; sys.path.insert(0,'..')
from ed import ed
P='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/'
ed(P+'c6letramiudaArte.ts',[
("  const [ax, az] = S.alavanca;\n  U.extra","  const [ax, az] = S.alavanca;\n  {\n    // (um claro na porta por onde se entra, para se achar a volta)\n    const { x, y } = S.mundo.entrada;\n    U.linha(V(x - 0.7, y + 2.9, S.caixa.Z0), V(x + 0.7, y + 2.9, S.caixa.Z0), V(0, 0, 1), { forca: 0.75, alcance: 3.6 });\n  }\n  U.extra"),
])
