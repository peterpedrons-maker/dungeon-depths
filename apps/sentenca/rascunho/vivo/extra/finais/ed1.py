B='/home/user/dungeon-depths/apps/sentenca/src/scene/'
def ed(f,L):
    s=open(B+f).read()
    for a,b in L:
        n=s.count(a)
        if n!=1: print('!!',f,n,a[:70])
        s=s.replace(a,b)
    open(B+f,'w').write(s)
ed('engine/finais.ts',[
("    larga() {\n","    larga() {\n      if (F?.pensou) dialogue.clear();\n"),
("    cx.fovCine = 0;\n    corte = true;\n    const p = f.planos[i];","    cx.fovCine = 0;\n    cx.camera.up.set(0, 1, 0); // (um plano pode ter torcido a câmera)\n    corte = true;\n    const p = f.planos[i];"),
])
ed('finais/base.ts',[
("vec3(0.96, 0.95, 0.94) * (0.24 + min(l, 0.55) * 0.42)","vec3(0.88, 0.91, 1.0) * (0.17 + min(l, 0.55) * 0.36)"),
("new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x9a968a });\n  const a","new THREE.MeshLambertMaterial({ color: 0xf2f4ff, emissive: 0x8c909c }); // (frio: um branco morno ganha uma beira vermelha no brilho)\n  const a"),
])
ed('finais/conf.ts',[
("new THREE.MeshLambertMaterial({ map: tex, transparent: true, alphaTest: 0.4,","new THREE.MeshLambertMaterial({ map: tex, color: 0x6c7484, transparent: true, alphaTest: 0.4,"),
])
ed('finais/subida.ts',[
("  const escuro = new THREE.Color(0x050506);","  // (o fundo: sem nada atrás, o pó de luz não se vê)\n  const fundo = new THREE.Mesh(new THREE.CylinderGeometry(15, 15, 60, 20, 1, false).translate(0, 12, 0), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false }));\n  fundo.renderOrder = -2;\n  g.add(fundo);\n  const escuro = new THREE.Color(0x050506);"),
("      cor.lerpColors(escuro, claro, L * L);\n","      cor.lerpColors(escuro, claro, L * L);\n      fundo.material.color.copy(cor);\n"),
])
ed('finais/nao.ts',[
("luzRisco.intensity = 16 *","luzRisco.intensity = 6.5 *"),
("V(-0.02, 1.38, 1.6), 42);\n        if (t < 4.4)","V(-0.02, 1.38 - 0.09 * peso, 1.6), 42);\n        if (t < 4.4)"),
])
# o céu
s=open(B+'finais/fora.ts').read()
a=s.index("    k.width = 256;\n    k.height = 96;"); b=s.index("    const t = pxTex(k, false);\n    t.wrapS")
s=s[:a]+"""    const [SW, SH] = [900, 300];
    k.width = SW;
    k.height = SH;
    const x2 = k.getContext('2d')!;
    const cores = ['#92b1c6', '#92b1c6', '#b4cddb', '#b4cddb', '#d3e3ea', '#ecf2f0', '#f0deb4'];
    for (let y = 0; y < SH; y++)
      for (let x = 0; x < SW; x++) {
        const h = y / SH; // 0 no alto, 1 no horizonte
        const a = Math.min(x, SW - x) / SW; // (dá a volta sem emenda)
        const sol = Math.exp(-(((x / SW - 0.69) / 0.1) ** 2));
        // nuvens compridas e finas, deitadas, mais apertadas junto ao horizonte
        const n = fbm(a * 15, h * 13 + 3 * h * h, 3, 5, 4);
        const nuvem = Math.max(0, n * 1.6 - 0.22) * passa(h, 0.15, 0.5) * (1 - passa(h, 0.8, 0.96));
        const v = h * 5.1 + sol * 1.7 * passa(h, 0.3, 1) + nuvem * 3.4;
        x2.fillStyle = cores[Math.max(0, Math.min(6, Math.round(v)))];
        x2.fillRect(x, y, 1, 1);
      }
"""+s[b:]
a=s.index("  const folha = (paras: string[], esq: boolean) => {"); b=s.index("  const nota = HER_PAGES")
f=s[a:b]
s=s[:a]+s[b:]
import re
f="\n".join(l[2:] if l.startswith('  ') else l for l in f.split('\n'))
f=f.replace("const folha = (paras: string[], esq: boolean) => {","export function folhaDela(paras: string[], esq: boolean) {\n  const [PW, PH] = [132, 176];").rstrip()
assert f.endswith('};'); f=f[:-1]
s=s.replace("// ══ O CADERNO DELA ══","// uma página do caderno dela, com a letra de sempre (book/font.ts)\n"+f+"\n\n// ══ O CADERNO DELA ══")
s=s.replace("pag(folha(","pag(folhaDela(")
for a,b in [
("new THREE.MeshLambertMaterial({ map, side: THREE.DoubleSide, emissive: 0x3a3428 })","new THREE.MeshLambertMaterial({ map, side: THREE.DoubleSide, color: 0x77736c })"),
("  chave.rotation.set(0, 0.24, 0);\n","  chave.rotation.set(0, 0.24, 0);\n  // (ao sol, o ferro é escuro)\n  chave.traverse((o) => o instanceof THREE.Mesh && ((o.material as THREE.MeshLambertMaterial).color.setHex(0x3c3a42), (o.material as THREE.MeshLambertMaterial).emissive.setHex(0)));\n"),
("lam({ map: pxTex(k), emissive: 0x8a8a84 })","lam({ map: pxTex(k), color: 0x8f8f8c, emissive: 0x3a3a38 })"),
("const miolo = new THREE.MeshLambertMaterial({ color: 0xdcbc84 });","const miolo = new THREE.MeshLambertMaterial({ color: 0x8a7650 });"),
]:
    if s.count(a)!=1: print('!!fora',s.count(a),a[:60])
    s=s.replace(a,b)
open(B+'finais/fora.ts','w').write(s)
# o cubo
ed('finais/cubo.ts',[
("    risco(N - 3, N * (0.3 + 0.5 * acaso(f, 3)), 3.3, 46, 0.25, 2);","    if (f > 1) risco(N - 3, N * (0.3 + 0.5 * acaso(f, 3)), 3.3, 46, 0.25, 2); // (na face do UM, só o ponto dele)"),
("abre * 1.4 +","abre * 1.1 +"),
("  couroT.repeat.set(2, 2.6);\n  const couro = new THREE.MeshLambertMaterial({ map: couroT });","  couroT.repeat.set(1, 1.3);\n  const couro = new THREE.MeshLambertMaterial({ map: couroT });\n  couro.color.setRGB(1.5, 1.35, 1.2);"),
("  const mio = new THREE.Mesh(new THREE.BoxGeometry(W - 0.02, H - 0.03, 0.16).translate(W / 2 + 0.03, 0, 0.09), papel);","  const [pE, pD] = [HER_RELATO[HER_RELATO.length - 1], HER_PAGES.find((p) => p.id === 'nota')!.body].map((b, i) => folhaDela(b.map((p) => tx(p)), i === 0));\n  const escrita = (map: THREE.Texture) => new THREE.MeshLambertMaterial({ map, color: 0xb4a898 });\n  const mio = new THREE.Mesh(new THREE.BoxGeometry(W - 0.02, H - 0.03, 0.16).translate(W / 2 + 0.03, 0, 0.09), [papel, papel, papel, papel, papel, escrita(pE)]);"),
("translate(W / 2, 0, 0), new THREE.MeshLambertMaterial({ color: [0xe2c794, 0xd8b880, 0xe8d2a4][i], side: THREE.DoubleSide })));","translate(W / 2, 0, 0), escrita(pD)));\n    // (o verso da folha: a página da esquerda)\n    p.add(new THREE.Mesh(new THREE.PlaneGeometry(W - 0.04, H - 0.04).rotateY(Math.PI).translate(W / 2, 0, -0.002), escrita(pE)));\n    void i;"),
("s.material.opacity = 0.18 * (1 - o.l) * Math.min(1, o.o * 1.2) * (o.sai > 0.002 ? 1 : 0) + 0.75 * o.l), s.scale.setScalar(0.13 + 0.2 * o.l);","s.material.opacity = 0.18 * Math.min(1, o.o * 1.2) * (o.sai > 0.002 ? 1 : 0) * Math.max(0, 1 - o.d * 6));"),
("dentro.material.opacity = 0.5 * o.l;","dentro.material.opacity = 0.42 * o.l;"),
("dentro.scale.setScalar(1 + 0.9 * o.l);","dentro.scale.setScalar(1.6 + 1.4 * o.l);"),
("    L1.intensity = 7.5 * (1 - 0.75 * passa(o.sai, 0.2, 1));","    L1.pos.set(entre(-1.2, 0.9, o.o), 1.4, entre(2.3, 1.9, o.o));\n    L1.intensity = 7 * (1 - 0.75 * passa(o.sai, 0.2, 1));"),
("    for (const m of [fundo, couro, papel]) m.color.setScalar(1);\n    papel.color.setHex(0xd8b880);\n",""),
("V(0, 0.02 - 0.1 * d, entre(0, 0.7, s)), entre(40, 36, perto)","V(0, 0, 0).lerp(cruz.localToWorld(meio.set(0, 0, -S / 2)).sub(c.g.getWorldPosition(orig)), Math.max(s * 0.4, macio(d))).add(V(0, -0.04 * perto, 0)), entre(40, 36, perto)"),
("  const HP = Math.PI / 2;\n  // `o`","  const HP = Math.PI / 2;\n  const meio = V();\n  const orig = V();\n  // `o`"),
("  const racha = { value: RACHA };\n  const luz = { value: 1 };","  const racha = { value: 0.74 };\n  const luz = { value: 1 };"),
("      const s = clarao(0xfff6dc, 1.1, 0.5);","      const s = clarao(0xf6f6ff, 0.9, 0);"),
("      for (const m of sopros) m.material.opacity = 0.5 * (1 - 0.8 * passa(q.t, 1.2, 2.6));\n",""),
("    volta: () => sopros.forEach((m) => (m.material.opacity = 0.5)),\n",""),
("cima.pos.set(d.x + 2.5, 9.5, d.z + 5);\n    cima.intensity = entre(34, 62, passa(t, 8.6, 10.5));","cima.pos.set(d.x + 4.2, 8, d.z + 7.5);\n    cima.intensity = entre(130, 150, passa(t, 8.6, 10.5));"),
("entre(1.15, 6.1, sobe)","entre(1.15, 7.0, sobe)"),
("entre(entre(6.1, 7.6, s)","entre(entre(7.0, 7.8, s)"),
("import { acaso,","import { HER_PAGES, HER_RELATO } from '../../story/herpages';\nimport { tx } from '../../i18n';\nimport { folhaDela } from './fora';\nimport { acaso,"),
])
import re
p=B+'finais/cubo.ts'; s=open(p).read()
i=s.index("  const sopros: THREE.Sprite[] = [];"); j=s.index("  // o chão: a mesma pedra lisa, sem fim")
s=s[:i]+s[j:]; open(p,'w').write(s)
ed('finais/lancar.ts',[
("V(0.0, 1.06 + 0.02 * Math.sin(t * 2), 1.75)","V(-0.3, 1.3 + 0.012 * Math.sin(t * 2), 1.7)"),
("V(vaga.x, vaga.y, 0.11)","V(vaga.x, vaga.y, 0.045)"),
("0.95 * u * (1 - u) * 2 * 0.62","0.72 * u * (1 - u)"),
("V(entre(0.02, 0.5, s), entre(1.55, 1.6, s), entre(2.6, 2.1, s)), V(entre(0.0, 0.42, s), entre(1.3, 1.55, s), entre(1.2, 0, s))","V(entre(-0.08, 0.72, s), entre(1.55, 1.62, s), entre(2.62, 2.1, s)), V(entre(-0.08, 0.55, s), entre(1.36, 1.55, s), entre(1.3, 0, s))"),
("        dado.pedra(0);\n        falou = 0;\n        void q;","        dado.pedra(0);\n        dado.brilho(1.5);\n        falou = 0;\n        void q;"),
("        R.volta();\n",""),
("forca: 0.26, paleta: 64 });\n          R.anda","forca: 0.42, paleta: 64 });\n          R.anda"),
("longe: 34, luz: 0x8a8a96, forca: 0.26, paleta: 64 });\n      },\n      quadro(q) {\n        const { alto","longe: 34, luz: 0x8a8a96, forca: 0.42, paleta: 64 });\n      },\n      quadro(q) {\n        const { alto"),
("        D.dobra(q);\n","        D.dobra(q);\n        if (q.t >= 4.9) q.ar({ cor: 0x000000, perto: 3.4, longe: 7, luz: 0xa0a0ac, forca: 0.36, paleta: 64 }); // (a luz de dentro é branca, em cinzas)\n"),
("map: papelDela(), side: THREE.DoubleSide, emissive: 0x2c2820 }","map: papelDela(), side: THREE.DoubleSide, color: 0x8c8c8c }"),
("0xe6ecfa, 5.5);","0xe6ecfa, 1.6);"),
("  let falou = 0;\n","  // o branco que cresce: a luz redonda, a abrir-se até encher tudo\n  const branco = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false, transparent: true, depthFunc: THREE.AlwaysDepth }));\n  branco.renderOrder = 999;\n  branco.visible = false;\n  O.c.g.add(branco);\n\n  let falou = 0;\n"),
("        q.veu(0xffffff, Math.pow(passa(t, 12.4, 15.9), 1.5));","        const cresce = limita((t - 12.6) / 3.1, 0, 1);\n        branco.visible = cresce > 0;\n        branco.position.copy(luz).sub(olho).normalize().add(olho);\n        branco.lookAt(O.c.noMundo(olho));\n        branco.scale.setScalar(entre(0.045, 1.35, Math.pow(cresce, 2.4)));\n        q.veu(0xffffff, passa(t, 14.6, 15.8));"),
("  const ar = { cor: 0x030304, perto: 5, longe: 15, luz: 0x9a96a4, forca: 0.3, paleta: 71 };","  const ar = { cor: 0x030304, perto: 6, longe: 18, luz: 0x9a9aa4, forca: 0.42, paleta: 64 };"),
("  usePalette(71);\n  const c = new Cena(palco, cenas);\n  const g = c.g;\n  const VAO","  usePalette(64);\n  const c = new Cena(palco, cenas);\n  const g = c.g;\n  const VAO"),
("0xe6e2da, 22);","0xe6e6ea, 34);"),
("  // o muro do alto, com o Contador","  // entre uma porta e outra, um contraforte (a emenda das três pedras); e o corredor segue para os dois lados\n  for (let i = 0; i <= 3; i++) {\n    const me = stoneBox(0.7, 5, 0.5, tipos[Math.min(2, i)].m, (i - 0.5) * VAO, 2.5, 0.1);\n    me.castShadow = me.receiveShadow = true;\n    c.kit.add(me);\n  }\n  for (const [x, m] of [[-5.2, tipos[0].m], [2.5 * VAO + 2, tipos[2].m]] as const) {\n    c.kit.add(stoneBox(4, 5, 0.6, m, x, 2.5, -0.3));\n    c.kit.add(stoneBox(4, 0.4, 5, m, x, -0.2, 2.2));\n  }\n  // o muro do alto, com o Contador"),
])
