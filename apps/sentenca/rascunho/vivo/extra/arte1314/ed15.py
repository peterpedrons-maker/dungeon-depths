R='/home/user/dungeon-depths/apps/sentenca/src/scene/'
def edita(p,rs):
    s=open(p).read()
    for x in rs:
        a,b=x[:2]; n=x[2] if len(x)>2 else 1
        assert s.count(a)==n,(s.count(a),a[:100])
        s=s.replace(a,b)
    open(p,'w').write(s)
edita(R+'abismoMuro.ts',[
("interface Bloco {","export interface Bloco {"),
("function talha(bs: Bloco[], seed: number) {","// (`em` = a parede em que se está; `vira` = nela, `a` cresce para a direita de quem olha; `quina` = o tom das quatro quinas: embaixo, lado, em cima, lado)\nexport function talha(bs: Bloco[], seed: number, o: { em?: (a: number, h: number, d: number) => THREE.Vector3; vira?: boolean; quina?: number[]; lascas?: number } = {}) {\n  const { em = noMuro, quina: QT = [0.7, 1.35, 1.4, 1.5], lascas = 0.13 } = o;\n  const ORDEM = o.vira ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2];"),
("(r() < 0.13 ? 0.05","(r() < lascas ? 0.05"),
("const P = ps.map((p) => noMuro(p.a, p.h, p.d));\n      for (const i of [0, 2, 1, 0, 3, 2]) {","const P = ps.map((p) => em(p.a, p.h, p.d));\n      for (const i of ORDEM) {"),
("b.k * [0.7, 1.35, 1.4, 1.5][i])","b.k * QT[i])"),
])
s=open(R+'abismo.ts').read()
i=s.index("// UMA CALHA DO DADO: o rego escuro"); j=s.index("// o contorno de uma boca: meia largura na altura v")
s=s[:i]+'''// AS CALHAS DO DADO (o canal lavrado) e o painel atrás das do oeste: abismoCalhas.ts
function calhasDoDado() {
  const { g, cor } = calhasLavradas(PISTA, doU, PARTIDAS);
  pinta(g, 1);
  g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
  return g.setIndex(cor.map((_, i) => i).slice(0, cor.length / 3));
}
'''+s[j:]
for a,b in [
("import { FUNDO_DO_MURO, lajeDoMuro, muroGeo, recuaNoMuro } from './abismoMuro';","import { calhasLavradas, FUNDO_DO_PAINEL, painelDoOeste, recuaNoPainel } from './abismoCalhas';\nimport { FUNDO_DO_MURO, lajeDoMuro, muroGeo, recuaNoMuro } from './abismoMuro';"),
("const CLARA = 2.6; // (a borda das calhas do dado: mais clara que qualquer pedra dali, menos que o giz)\n",""),
("  // o alto se fecha numa abóbada\n","  if (x < -7.9 && y < 17 && z > -24) D = mix(D, FUNDO_DO_PAINEL, recuaNoPainel(noU(V(x, y, z)), y)); // (o painel do oeste: abismoCalhas.ts)\n  // o alto se fecha numa abóbada\n"),
("    calhasDoDado(),\n","    calhasDoDado(),\n    ...painelDoOeste(doU, NICHOS.map((_, i) => ({ u: noU(NICHOS[i]), y: nicho(i).c.y }))),\n"),
("y > 0 ? 1 : y > 0.03 ? 9.5 : 5.5 + y * 8","y > 0 ? 0.8 : y > 0.03 ? 4.4 : 2.6 + y * 3"),
("const CLARAO = 8;","const CLARAO = 5;"),
("uFogoR: { value: 13 }","uFogoR: { value: 6.5 }"),
]:
    assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
open(R+'abismo.ts','w').write(s)
