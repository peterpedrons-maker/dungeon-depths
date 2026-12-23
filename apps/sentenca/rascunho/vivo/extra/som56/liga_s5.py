# liga os sons da s5 (docs/cap5/som.md, «Ferro-Velho»): python3 liga_s5.py <c5ferrovelho.ts>. Cada trecho tem de existir uma vez só; se um mudou, nada é escrito
import sys
f = sys.argv[1]; s = open(f).read()
P = [
# 1. a manivela que não gira
("ctx.sfx('latchShut', undefined, V(0, 1, -4.3), 0.6);", "ctx.sfx('cap5', 'emperra', V(cxTecla('manivela'), 1, -4.3));"),
# 2. a frase aceita: a calha anda (1,9 s) e a portinhola sobe com o contrapeso
("    ctx.sfx('chainRun', undefined, V(0, 4, -1), 0.8);\n", "    ctx.sfx('cap5', 'calhaAnda', V(0, 4, TR.z));\n    if (!solved) ctx.sfx('cap5', 'portinhola', V(PH.x, 0.5, 0));\n"),
# 3. as teclas: descem, ou sobem se já estavam na frase
("    ctx.sfx('maquina', 'tecla', V(0, 1, -4.3));\n", "    ctx.sfx('cap5', frase.s === id || frase.p === id || frase.r === id ? 'teclaSobe' : 'tecla', V(cxTecla(id), 1, -4.3));\n"),
("  const toca = (id: string) => {\n", "  const cxTecla = (id: string) => (BC.teclas.indexOf(id) - 4) * -BC.passo; // (de que lado soa)\n  const toca = (id: string) => {\n"),
# 4. a calha assenta (no mesmo instante do tranco) e, no fim, as três teclas sobem
("        if (passou(0.95)) ctx.sfx('latchShut', undefined, V(0, 4, -1), 0.8);\n", "        if (passou(0.98) && ctx.here()) ctx.sfx('cap5', 'calhaAssenta', V(0, 4, TR.z));\n"),
("          frase.s = frase.p = frase.r = null; // (a frase fica nos vãos enquanto acontece)\n", "          frase.s = frase.p = frase.r = null; // (a frase fica nos vãos enquanto acontece)\n          if (ctx.here()) ctx.sfx('cap5', 'teclaSobe', V(0, 1, -4.3));\n"),
# 5. o contrapeso chega ao dente (0,8 do passo: poePeso)
("        pesoK = pesoK < gasto ? Math.min(gasto, pesoK + dt / 1.2) : gasto;\n", "        const antes = pesoK;\n        pesoK = pesoK < gasto ? Math.min(gasto, pesoK + dt / 1.2) : gasto;\n        if (Math.floor(antes + 0.2) < Math.floor(pesoK + 0.2) && ctx.here()) ctx.sfx('cap5', 'dente', V(CP.x, 2, CP.z));\n"),
# 6. as garras abrem
("        quedaT += dt;\n", "        const antes = quedaT;\n        quedaT += dt;\n        if (ctx.here()) bolas.forEach((b, k) => { const g = voos[k].trechos[0].t0 - 0.14; if (antes < g && quedaT >= g) ctx.sfx('cap5', 'garra', b.casa); });\n"),
# 7. a bola rola (a cada quadro) e bate
("      // (o som de cada batida: na chapa, na taça, na sucata)\n", "      if (i > 0 && i % 3 === 1 && !q.cai && ctx.here()) ctx.sfx('cap5', `rola${b.tam}${'cgl'[CALHAS.find((c) => c.id === v.por[(i - 1) / 3])!.vao]}`, b.m.position);\n      // (o som de cada batida: na chapa, na taça, na sucata)\n"),
("        ctx.sfx(ultimo ? (v.certa ? 'panStop' : 'stoneFall') : 'maquina', ultimo ? undefined : 'tecla', w.b, 0.5 + 0.25 * b.tam);\n", "        const onde = em ? (CALHAS.find((c) => c.id === em)!.vao ? 'grade' : 'chapa') : ultimo ? (v.certa ? 'taca' : 'sucata') : w.b.y > 0.9 ? 'aro' : 'sucata';\n        ctx.sfx('cap5', onde + b.tam, w.b, w.pulo ? 0.55 : 1);\n"),
# 8. a tranca que sai do arco
("          if (v.certa && quedaT > v.trechos.at(-1)!.t1) trancas[k].k =", "          if (v.certa && quedaT > v.trechos.at(-1)!.t1 && trancas[k].k === 0 && ctx.here()) ctx.sfx('cap5', 'tranca', V(TZ.x, TZ.y, trancas[k].z));\n          if (v.certa && quedaT > v.trechos.at(-1)!.t1) trancas[k].k ="),
# 9. o quarto: ferro velho parado
("    ambience: { size: 0.7, fontes: [{ som: 'queda', x: 14, y: -8, z: -6, r: 30, v: 0.25, lp: 340 }] },", "    ambience: {\n      size: 0.7,\n      quarto: { trickle: 0, trickleNear: 0, dripBase: 0.05, dripEvery: [9, 24], dripFar: 0.8, windTone: 0.6, verbLP: 6000, nearK: 1.1 },\n      fontes: [{ som: 'queda', x: 14, y: -8, z: -6, r: 30, v: 0.25, lp: 340 }],\n      raros: [{ som: 'c5ferro', cada: [40, 95], x: X0 + 1.4, y: 1, z: Z0 + 1.4, r: 40, v: 1.4, quando: () => !mov && (!puxada || solved) }], // (o monte do canto da entrada: o mais longe da portinhola)\n    },"),
]
for a, _ in P:
    if s.count(a) != 1: sys.exit(f'nada escrito: {s.count(a)} vezes: {a[:80]}')
for a, b in P: s = s.replace(a, b)
open(f, 'w').write(s)
print('ligado')
