import sys; sys.path.insert(0,'/tmp/claude-0/s/744101831698/scratchpad/c6arte')
from ed import ed
R='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/'
ed(R+'c6retratoMural.ts',[
("type Forma = ","export type Forma = "),
("const tubo = (ps","export const tubo = (ps"),
("const ovo = (cx","export const ovo = (cx"),
("const cabe = (f","export const cabe = (f"),
("export function luzDoMural(A: Alturas, luz: P): Uint8Array {","// (`rente`: a luz vem de longe, com essa subida por metro, e não da palavra ao lado: a mesma em toda a pedra)\nexport function luzDoMural(A: Alturas, luz: P, rente?: number): Uint8Array {"),
("const sobe = (0.5 - z[k]) / D;","const sobe = rente ?? (0.5 - z[k]) / D;"),
])
ed(R+'c6sempre.ts',[
("import type { Box } from '../types';\n","import type { Box } from '../types';\nimport { frisoDeSempre } from './c6sempreArte';\n"),
(" Forma simples: a arte é do cenógrafo; o que não muda são os quadros, a ordem e a palavra."," A arte (o relevo e a luz dele) é c6sempreArte.ts; o que não muda são os quadros, a ordem e a palavra."),
])
s=open(R+'c6sempre.ts').read()
i=s.index("type P = [number, number];"); j=s.index("// a laje sai mais que as folhas")
s=s[:i]+s[j:]
i=s.index("export function achadoSempre"); 
s=s[:i]+"""export function achadoSempre(kit: Kit, S: Sempre, seed: number): Box[] {
  const [z0, z1] = S.z;
  const topo = S.letra[0] + S.letra[1] * 0.75; // (do chão ao alto da laje)
  frisoDeSempre(kit, S, { laje: LAJE, sai: SAI, topo: topo - S.base }, seed);
  return S.paredes.map((x, w) => {
    const oeste = w === 0;
    kit.inscribe({ words: [S.palavra], x: oeste ? x + LAJE + 0.012 : x - LAJE - 0.012, y: S.chao + S.letra[0], z: (z0 + z1) / 2, nx: oeste ? 1 : -1, nz: 0, size: S.letra[1], age: 0.06, seed: seed + w });
    return { min: new THREE.Vector3(oeste ? x : x - SAI, S.chao + S.base - 0.08, z0), max: new THREE.Vector3(oeste ? x + SAI : x, S.chao + topo, z1) };
  });
}
"""
open(R+'c6sempre.ts','w').write(s)
ed(R+'c6vistacansada.ts',[("achadoSempre(kit, SALA.sempre as Sempre, M.rocha, M.clara, 7380)","achadoSempre(kit, SALA.sempre as Sempre, 7380)")])
