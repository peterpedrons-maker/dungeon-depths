import sys; sys.path.insert(0,'/tmp/claude-0/s/744101831698/scratchpad/c6arte')
from ed import ed
B='/home/user/dungeon-depths/apps/sentenca/src/scene/'
R=B+'rooms/'
ed(R+'c6arte.ts',[
("export function emCinza<M extends THREE.Material>(m: M, ganho = 1): M {","// (`teto` = o mais claro que chega: perto de um fogo, a cal de uma escrita estourava)\nexport function emCinza<M extends THREE.Material>(m: M, ganho = 1, teto = 9): M {"),
("vec3(0.3, 0.55, 0.15)) * ${f1(ganho)}; outgoingLight","vec3(0.3, 0.55, 0.15)) * ${f1(ganho)};${teto < 9 ? ` l6 = ${f1(teto)} * (1.0 - exp(-l6 / ${f1(teto)}));` : ''} outgoingLight"),
("|c6${ganho}`;","|c6${ganho}|${teto}`;"),
])
ed(B+'sombraLuz.ts',[("/ (1.0 + 0.17 * q), uF[i].z);","/ (1.0 + 0.3 * q), uF[i].z);")])
ed(R+'c6vistacansadaArte.ts',[
("ex6 += 2.1 * f9.x + 0.07 * min(f9.y, 1.0);","ex6 += 2.3 * f9.x + 0.05 * min(f9.y, 1.0);"),
])
ed(R+'c6vistacansada.ts',[
("  for (const q of titulo.panels) emCinza(q.mat, 1.5);\n","  for (const q of titulo.panels) emCinza(q.mat, 1.2, 0.8);\n"),
("  kit.bake();\n  caixaS9(","  cinzaTudo(kit.group);\n  kit.bake();\n  caixaS9("),
("  boxes.push(...laminas.map((l) => l.box));\n","  for (const ins of kit.inscriptions) for (const q of ins.panels) if (!linha.includes(ins)) cinzaDoFogo(q.mat);\n  boxes.push(...laminas.map((l) => l.box));\n"),
])
s=open(R+'c6arte.ts').read()
s=s.replace("  if (m.userData.cinza6) return m;","  if (m.userData.cinza6 || m.userData.pedra6) return m;")
a="  m.customProgramCacheKey = () => `pedra6|"
assert s.count(a)==1
s=s.replace(a,"  m.userData.pedra6 = true;\n"+a)
b="\n// ══ O QUE DEIXA DE SER ══"
assert s.count(b)==1
s=s.replace(b,"""// as peças do jogo inteiro (a porta, a argola, o arco da entrada) em cinza, só nesta sala: os materiais delas são de todas, por isso vão cópias
export function pecasEmCinza(os: THREE.Object3D[], ganho = 1, teto = 9) {
  const novo = new Map<THREE.Material, THREE.Material>();
  const troca = (m: THREE.Material): THREE.Material => {
    if (!((m as THREE.MeshLambertMaterial).isMeshLambertMaterial || (m as THREE.MeshBasicMaterial).isMeshBasicMaterial) || m.userData.pedra6 || m.blending !== THREE.NormalBlending) return m;
    let n = novo.get(m);
    if (!n) {
      n = m.clone();
      n.onBeforeCompile = m.onBeforeCompile;
      n.customProgramCacheKey = m.customProgramCacheKey;
      novo.set(m, emCinza(n, ganho, teto));
    }
    return n;
  };
  for (const o of os)
    o.traverse((q) => {
      const m = q as THREE.Mesh;
      if (m.isMesh) m.material = Array.isArray(m.material) ? m.material.map(troca) : troca(m.material);
    });
}
"""+b,1)
open(R+'c6arte.ts','w').write(s)
s=open(R+'c6vistacansada.ts').read()
s=s.replace("  cinzaTudo(kit.group);\n","")
s=s.replace("  for (const ins of kit.inscriptions) for (const q of ins.panels) if (!linha.includes(ins)) cinzaDoFogo(q.mat);\n","")
s=s.replace("  const entrance = buildEntrance(","  const dantes = kit.group.children.length;\n  const entrance = buildEntrance(",1)
s=s.replace("  argolaNaPorta(door);\n","  argolaNaPorta(door);\n  pecasEmCinza(kit.group.children.slice(dantes), 0.8, 0.4);\n",1)
s=s.replace("import { corredor6, emCinza, noQuadro }","import { corredor6, emCinza, noQuadro, pecasEmCinza }")
open(R+'c6vistacansada.ts','w').write(s)
