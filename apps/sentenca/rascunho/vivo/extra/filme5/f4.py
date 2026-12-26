from ed import ed
ed('manto.ts',[
("l: number, bal = 0): { tras: Parte; frente: Parte } => {","l: number, bal = 0, ang = 0): { tras: Parte; frente: Parte } => {"),
("  const at = (p: number, q: number): number[] => [x + p * R * (l < 0 ? -1 : 1), y + q * R];\n","  const [ca, sa] = [Math.cos((ang * Math.PI) / 180), Math.sin((ang * Math.PI) / 180)];\n  const at = (p: number, q: number): number[] => { const a = p * R * (l < 0 ? -1 : 1); const b = q * R; return [x + a * ca - b * sa, y + a * sa + b * ca]; };\n"),
("// até onde vai o corpo por baixo do pano","// as ancas e as coxas, já com o pano por cima (para a pele nunca espreitar onde ele se estica)\nexport const ancas = (c: Corpo): Parte => ({ fs: [c.pE, c.pD].map((p) => tubo([[...p[0], 0.054 * c.h], [mix(p[0][0], p[1][0], 0.7), mix(p[0][1], p[1][1], 0.7), 0.047 * c.h]])), k: CARVAO.k, t: CARVAO.t, mudo: true });\n// até onde vai o corpo por baixo do pano"),
])
ed('tamanho.ts',[
("import { abasDoManto, agarra,","import { abasDoManto, agarra, ancas,"),
("0.12 * Math.sin(t * 6));","0.12 * Math.sin(t * 6), 0.75 * (q.p.inc ?? 0));"),
("...(q.r.yaw! > 45 ? mD4 : []), ...baixo, ...tronco,","...(q.r.yaw! > 45 ? mD4 : []), ...baixo, ...(q.r.yaw! > 45 ? [ancas(c)] : []), ...tronco,"),
])
s=open('tamanho2.ts',encoding='utf8').read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
r("import { abasDoManto, bloco,","import { abasDoManto, ancas, bloco,")
r("capuz, escrita,","capuz, daGola, escrita,")
r("guarda, pedacos,","guarda, manga, mangasVazias, maoDe, pedacos,")
r("import { cam, caneta, em, lajes, leva, pedra, voce,","import { cam, caneta, em, lajes, leva, MANGA, pedra, voce,")
r("    const bra = [...da, caido(A.bD[0], A.bD[1], A.bD[2], esc ? T[1][3] : T[5][4], HA, bal)];\n","    const mg = (la: 1 | -1) => manga(daGola(A.pesc, la > 0 ? A.bE : A.bD), L, r, maoDe(A, la), { peso: 0.04 * HA, bal: bal * la, pulso: 0.0155 * HA });\n    const [bra, outro] = [mg(-1), mg(1)];\n    const fr = Math.abs(yaw) < 45;\n")
r("...(esc ? bra : []), ...sa.baixo, ...sa.tronco, ...ab.frente,","...(esc ? bra : fr ? [] : outro), ...sa.baixo, ...(fr ? [] : [ancas(A)]), ...sa.tronco, ...ab.frente,")
r("...(esc ? [] : bra)], HA);","...(esc ? outro : fr ? [...outro, ...bra] : bra)], HA, 0.0105, 0.0052);")
r("  const cd = cabecao(G, A.HR);","  const cd = cabecao(G, A.HR);\n  const L = MANGA * HA; // (a mesma manga nos dois: ao alto mal lhe passa do cotovelo)\n  const r = 0.041 * HA;")
r("gb = bloco([...ab.tras, ...sb.baixo, ...bt,","const mb = (la: 1 | -1) => manga(daGola(B.pesc, la > 0 ? B.bE : B.bD), L, r * 1.04, maoDe(B, la), { peso: 0.04 * HA, bal: bal * la, pulso: 0.0155 * HB });\n    gb = bloco([...ab.tras, ...mb(-1), ...sb.baixo, ...bt, ancas(B),")
r("...eb, caido(B.bE[0], B.bE[1], B.bE[2], T[13][4], HB, bal)], HB, 0.0085)","...mb(1)], HB, 0.0085, 0.004)")
r("bloco([...ab.frente, bolsa], HA)","bloco([...mangasVazias(T, L, r), ...ab.frente, bolsa], HA)")
open('tamanho2.ts','w',encoding='utf8').write(s)
s=open('tamanho3.ts',encoding='utf8').read()
r("cabecao, caido, capuz,","cabecao, capuz, cotovelo,")
r("gola, ponta,","gola, manga, ponta,")
r("import { cam, pedra,","import { cam, MANGA, pedra,")
a=s.index("  const oD: P2 = ["); b=s.index("  const hD = mao(")
s=s[:a]+"  // (os ombros, os cotovelos: o braço tem sempre o mesmo comprimento, e dobra)\n  const L = MANGA * 89; // (a mesma manga, a esta escala)\n  const oD: P2 = [G.x + 16, G.y + 4];\n  const cD = cotovelo(oD, w, 17.5, 15.5, 1);\n"+s[b:]
import re
a=s.index("  const brD: Parte"); b=s.index("  // ── a mão que conta ──")
s=s[:a]+"  const brD = manga([[G.x + 7, G.y + 1.4], oD, cD, [w[0], w[1] + 1.2]], L, 5, [{ fs: hD.fs, k: 0.86, dep: hD.dep }], { peso: 2.4, bal: 0.5 * Math.sin(u * 4), pulso: 1.8 });\n"+s[b:]
a=s.index("  const oE: P2 = ["); b=s.index("  const hE = mao(")
s=s[:a]+"  const oE: P2 = [G.x - 16, G.y + 4];\n  const cE = cotovelo(oE, wE, 17.5, 15.5, -1);\n"+s[b:]
a=s.index("  const brE: Parte"); b=s.index("  const ab = abasDoManto")
s=s[:a]+"  const brE = manga([[G.x - 7, G.y + 1.4], oE, cE, [wE[0], wE[1] + 1.2]], L, 5, [{ fs: hE.fs, k: 0.86, dep: hE.dep }], { peso: 2.4, bal: 0.4 * Math.sin(u * 3), pulso: 1.7 });\n"+s[b:]
a=s.index("  const i0 = z.findIndex"); b=s.index("  const cz = capuz(")
s=s[:a]+s[b:]
r("bloco([brE, caido(oE, cE, wE, tE[4], 74, 0.4 * Math.sin(u * 3), 5), brD, caido(oD, cD, w, tD[4], 74, 0.6 * Math.sin(u * 4), 5), ...ab.frente,","bloco([...brE, ...brD, ...ab.frente,")
r("1.18, 1, [...ds, 0]","1.04, 1, [...ds, 0]")
open('tamanho3.ts','w',encoding='utf8').write(s)
