import sys; sys.path.insert(0,'..')
from ed import ed
P='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/'
ed(P+'c6letramiudaArte.ts',[
("  const [mx0, mz0, mx1] = S.maquina.rect;\n  const meio = S.maquina.largura / 2 + 0.01;","  const [mx0, , mx1] = S.maquina.rect;\n  const meio = S.maquina.largura / 2 + 0.01;"),
("import { Malha, type Em } from './c5quasesemsomArte';\n","import { saidaS6 } from './c6correnteArte';\nimport { Malha, type Em } from './c5quasesemsomArte';\n"),
("const LEIS_Z =","// a saída: o mesmo corredor em folhas, com o fecho frio, da s6 (só lê a caixa, a saída e a pedra das peças)\nexport const saida78 = (kit: Kit, A: { pecas: THREE.Material }, S: { caixa: SalaS7['caixa']; mundo: { saida: { x: number } } }, fecha: boolean) => saidaS6(kit, A as unknown as Parameters<typeof saidaS6>[1], S as unknown as Parameters<typeof saidaS6>[2], fecha);\nconst LEIS_Z ="),
])
ed(P+'c6letramiuda.ts',[
("meiaPedra, placaS7 }","meiaPedra, placaS7, saida78 }"),
("import { saidaS6 } from './c6correnteArte';\n",""),
("saidaS6(kit, A, SALA, !comS8)","saida78(kit, A, SALA, !comS8)"),
])
