import sys; sys.path.insert(0,'/tmp/claude-0/s/744101831698/scratchpad/c6arte')
from ed import ed
R='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/'
ed(R+'c6sempreArte.ts',[
("lascas: 0, k: 0.75 });","lascas: 0, k: 1.7 });"),
("return [{ f, tom: 0.78 }","return [{ f, tom: 0.56 }"),
("0, 1), tom: 0.7 }))];","0, 1), tom: 0.56 }))];"),
(" // (o nariz: diz para onde ele vai)\n"," // (o nariz: diz para onde ele vai)\n  // o cabelo, curto: da testa à nuca, pela orelha\n  { f: cabe((x, y) => {\n    const [u, v] = [(x - 0.05) / 0.062, (y - 0.584) / 0.063];\n    const q = 1 - u * u - v * v;\n    return q <= 0 || v < 0.42 + 0.95 * u || v < -0.75 ? -1 : 0.018 + 0.042 * Math.sqrt(q);\n  }, -0.015, 0.52, 0.115, 0.65), tom: 0.36 },\n"),
])
