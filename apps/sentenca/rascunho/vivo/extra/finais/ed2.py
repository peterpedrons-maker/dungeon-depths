B='/home/user/dungeon-depths/apps/sentenca/src/scene/'
def ed(f,L):
    s=open(B+f).read()
    for a,b in L:
        n=s.count(a)
        if n!=1: print('!!',f,n,a[:70])
        s=s.replace(a,b)
    open(B+f,'w').write(s)
ed('finais/base.ts',[
("    pedra: (k) => void (uPedra.value = k),\n    brilho: (k) => mats.forEach((m) => (m.emissiveIntensity = 0.5 * k)),",
"""    pedra(k) {
      uPedra.value = k;
      mats.forEach((m) => (m.emissiveIntensity = 0.5 * luz * (1 - k)));
      cravo.emissiveIntensity = 0.6 * (1 - k);
    },
    brilho(k) {
      luz = k;
      mats.forEach((m) => (m.emissiveIntensity = 0.5 * k * (1 - uPedra.value)));
    },"""),
("  const uPedra = { value: 0 };","  const uPedra = { value: 0 };\n  let luz = 1;"),
("* (0.17 + min(l, 0.55) * 0.36)","* (0.13 + min(l, 0.4) * 0.3)"),
("export function fazChave() {\n  const ferro = new THREE.MeshLambertMaterial({ color: 0xb8b6c0, emissive: 0x34323a });","// `claro`: debaixo de uma luz forte o ferro tem de ser escuro, senão estoura\nexport function fazChave(claro = false) {\n  const ferro = new THREE.MeshLambertMaterial(claro ? { color: 0x3c3a42 } : { color: 0xb8b6c0, emissive: 0x34323a });"),
])
s=open(B+'finais/fora.ts').read()
i=s.index("  // (ao sol, o ferro é escuro)\n"); j=s.index("\n",s.index("chave.traverse",i))+1
s=s[:i]+s[j:]; s=s.replace("const chave = fazChave();","const chave = fazChave(true);").replace("color: 0x77736c })","color: 0x96959c })").replace("color: 0x8f8f8c, emissive: 0x3a3a38","color: 0xb0b0ae, emissive: 0x4a4a48")
open(B+'finais/fora.ts','w').write(s)
ed('finais/cubo.ts',[
("    risco(2, N * acaso(f, 1), 0.2, 74, 0, 3);\n    risco(N * acaso(f, 2), 2, 1.5, 60, 0.1, 3);\n","    if (f === 1) (risco(2, 6, 0.9, 24, 0, 3), risco(N - 3, N - 9, 4.0, 20, 0.1, 3)); // (na face do UM só se partem as quinas: o que se vê é o ponto)\n    else (risco(2, N * acaso(f, 1), 0.2, 74, 0, 3), risco(N * acaso(f, 2), 2, 1.5, 60, 0.1, 3));\n"),
(" // (na face do UM, só o ponto dele)",""),
("  const p = peles(quadro, racha, luz, true).map((x) => x.mat);","  const p = peles(quadro, racha, luz, true).map((x) => x.mat);\n  for (const m of p) m.color.setRGB(1.5, 1.45, 1.4);"),
("  // o pó de cada batida","  const topo = c.kit.light(0, 6, 0, 0xf2efe6, 0); // (no fim: a face de cima)\n  topo.range = 6.5;\n  // o pó de cada batida"),
("    cima.pos.set(d.x + 4.2","    topo.pos.set(d.x + 1.2, 6.4, d.z + 1.6);\n    topo.intensity = 46 * passa(t, 8.8, 10.6);\n    cima.pos.set(d.x + 4.2"),
("entre(1.15, 7.0, sobe)","entre(1.15, 8.0, sobe)"),
("entre(entre(7.0, 7.8, s)","entre(entre(8.0, 7.8, s)"),
])
ed('finais/lancar.ts',[
("  const pau = new THREE.MeshLambertMaterial({ map: tabuas() });","  const pau = new THREE.MeshLambertMaterial({ map: tabuas() });\n  pau.color.setRGB(2.1, 1.25, 0.65); // (a única cor do corredor)"),
("  const chave = fazChave();","  const chave = fazChave(true);"),
("V(-0.4, 0.02, 0.04)","V(-0.35, 0.02, 0.03)"),
("'#f6e6c4' : '#f2e0ba'","'#fbf6ea' : '#f4eee0'"),
("O.olhos.z + 0.02 * vira)","O.olhos.z - 0.27 * vira * (1 - sobe))"),
("0.34, 0.66, vira)","0.34, 0.64, vira)"),
("V(ali.x - 0.05, 0, ali.z)","V(ali.x - 0.04, 0, ali.z + 0.02)"),
("entre(entre(52, 41, vira)","entre(entre(52, 39, vira)"),
])
