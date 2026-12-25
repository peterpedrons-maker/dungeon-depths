import sys; sys.path.insert(0,'/tmp/claude-0/s/744101831698/scratchpad/c6arte')
from ed import ed
R='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/'
ed(R+'c6letramiudaArte.ts',[
("export function maquinaS7(","""// o que é sólido por cima do quadro (para o dado; ninguém chega lá a pé): a verga, o eixo com as rodas e o friso, com as medidas do desenho. Entre uma e outra não cabe um
// dado, e nenhuma faz beirada à frente da de baixo: ele não tem onde pousar. (Por cima dos poços, o bloco da máquina já vai até o teto)
export function vergaS7(S: SalaS7) {
  const [x0, , x1, z0] = S.maquina.rect;
  const de = (a: number, y0: number, b: number, y1: number) => ({ min: V(a, y0, z0), max: V(b, y1, S.caixa.Z1) });
  return [
    de(x0 + 0.46, S.maquina.boca, x1 + 0.04, VERGA),
    de(x0 + EIXO.d - RODA, EIXO.y - RODA, x0 + EIXO.d + RODA, EIXO.y + RODA),
    de(x1 - 0.2, FRISO, x1 + 0.04, S.planta.teto),
  ];
}
export function maquinaS7("""),
("const EIXO = { d: 1.2, y: 5.76 };","const EIXO = { d: 1.2, y: 5.76 };\nconst RODA = 0.37; // (o raio das rodas das leis)"),
("roda(0.37, 10, 0.12)","roda(RODA, 10, 0.12)"),
])
s=open(R+'c6letramiuda.ts').read()
l=[q for q in s.split('\n') if "from './c6letramiudaArte'" in q][0]; print(l)
n=l.replace(" } from",", vergaS7 } from")
a="  rects.push([Q.rect[0], Q.rect[1], Q.rect[2], Q.rect[3]]);\n"
assert s.count(a)==1
s=s.replace(l,n).replace(a,"  boxes.push(...vergaS7(SALA)); // (a verga, o eixo com as rodas e o friso, por cima do quadro: o dado atravessava-os)\n"+a)
open(R+'c6letramiuda.ts','w').write(s)
