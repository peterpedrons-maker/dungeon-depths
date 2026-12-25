import sys; sys.path.insert(0,'/tmp/claude-0/s/744101831698/scratchpad/c6arte')
from ed import ed
R='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/'
ed(R+'c6corte.ts',[
("""      let ve = tudo;
      if (!ve && (olho.x - p.x) * n.x + (olho.y - p.y) * n.y + (olho.z - p.z) * n.z > -0.03) {""",
"""      const fora = (olho.x - p.x) * n.x + (olho.y - p.y) * n.y + (olho.z - p.z) * n.z; // (quanto o olho está para a frente da placa)
      // (vista de raspão, fica: o `polygonOffset` da escrita cresce sem limite de fio, e põe um ponto ou outro dela por cima da parede. A imagem tem de ser a mesma)
      let ve = tudo || Math.abs(fora) < 0.08 * p.distanceTo(olho);
      if (!ve && fora > 0) {"""),
])
