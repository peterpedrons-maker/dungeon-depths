exec(open('/tmp/claude-0/s/744101831698/scratchpad/s6arte/ed2.py').read().split("ed(A,[")[0])
s=open(A).read()
# as partes do shader fora do modelo aninhado
i=s.index("        ${o.lisa\n          ? `\n"); j=s.index("        }`}`,\n",i)
bloco=s[i:j]
meio=bloco.index("          : `\n")
liso=bloco[len("        ${o.lisa\n          ? `\n"):meio].rstrip()
assert liso.endswith("`"); liso=liso[:-1]
bruto=bloco[meio+len("          : `\n"):]+"        }"
s=s[:i]+"        ${o.lisa ? doChao : dasLinhas}`,\n"+s[j+len("        }`}`,\n"):]
liso=liso.replace("${passos.map((s) => `d = min(d, seg6(vP5.xz, ${s}));`).join('\\n')}","${perto}")
k=bruto.index("${LINHAS.map("); k2=bruto.index(".join('\\n          ')}",k)+len(".join('\\n          ')}")
lin=bruto[k:k2]
bruto=bruto.replace(lin,"${aguas}")
m=lin[len("${LINHAS.map(([h, e], i) => `"):-len("`).join('\\n          ')}")]
b=s.index("          ${o.lisa && !baixa\n"); e=s.index("            : ''}`,",b)
br=s[b:e]; brilho=br[br.index("? `")+3:br.rindex("`")]
s=s[:b]+"          ${o.lisa && !baixa ? brilho : ''}`,"+s[e+len("            : ''}`,"):]
defs="  const perto = passos.map((s) => 'd = min(d, seg6(vP5.xz, ' + s + '));').join(' ');\n  const aguas = LINHAS.map(([h, e], i) => `"+m+"`).join(' ');\n  const doChao = `\n"+liso+"`;\n  const dasLinhas = `\n"+bruto+"`;\n  const brilho = `"+brilho+"`;\n"
s=s.replace("  m.onBeforeCompile = (sh, r) => {\n",defs+"  m.onBeforeCompile = (sh, r) => {\n",1)
open(A,'w').write(s)
ed(A,[
("smoothstep(9.95, 10.45, vP5.x) * smoothstep(8.7, 7.0, vP5.y) * step(3.4, vP5.y) * step(abs(vP5.z + 6.42), 1.8)","smoothstep(9.75, 10.1, vP5.x) * smoothstep(8.7, 7.0, vP5.y) * step(3.4, vP5.y) * smoothstep(1.85, 1.45, abs(vP5.z + 6.42))"),
("float c = ${o.lisa ? '0.33'","float c = ${o.lisa ? '0.4'"),
("mix(0.58, 1.75, gasto6)","mix(0.55, 1.9, gasto6)"),
("    if (c.lado === 2 || c.lado === 3 || c.lado < 0) livre = ss(h, 4.4, 6.8) * 0.9;","    if (c.lado === 2 || c.lado < 0) livre = ss(h, 4.4, 6.8) * 0.9;\n    if (c.lado === 3) livre = ss(h, 6.7, 8.6) * 0.9;"),
("0xd4d0ea, 46)","0xd4d0ea, 80)"),
("  beira: number; // (m) a margem desenhada acaba esta distância antes da água, e a beira gasta continua dali\n",""),
])
s=open(A).read()
a=s.index("  // ══ A BEIRA DA MARGEM"); b=s.index("  const liso = [",a); c=s.index("  ];\n",b)
s=s[:a]+"""  // ══ A MARGEM: o chão inteiro numa folha só; do lado da água, ele entra nela numa barriga lisa (o chão de verdade acaba na quina, onde o jogador já não chega);
  // no pé da escada, segue plano até ela
  const beira: [number, number][] = [[M.marg.z1 - M.sala[2], 0], [2.4, 0], [0.55, 0], [0.3, 0], [0.08, -0.02], [-0.08, -0.07], [-0.26, -0.17], [-0.55, -0.32], [-1.0, -0.56], [-1.8, -1.0], [-3.2, -1.75]];
  const xs = [M.sala[0], E.x1 - 0.01];
  for (let i = 0; i <= 30; i++) xs.push(mix(E.x1 + 0.01, X1 + 0.3, i / 30));
  const liso = [
    lg.liso,
    lajeGeo(M, 0, 5),
    folha(xs.length - 1, beira.length - 1, (i, j) => {
      const x = xs[i];
      const [d, y] = beira[j];
      if (i < 2) return [x, M.marg.y, Math.min(E.zLow, M.marg.z1 - d)];
      const w = noise3(x * 0.45, 1, 0, 15) * 0.5 + noise3(x * 1.1, 1, 0, 16) * 0.16;
      return [x, M.marg.y + y + (j > 5 ? w * 0.12 : 0), M.marg.z1 - d + (j > 2 ? (w + 0.25) * ss(j, 2, 6) * 0.7 : 0)];
    }, (c) => V(c.x, c.y + 5, c.z + 2)),
"""+s[c:]
open(A,'w').write(s)
ed(B,[
("porta: SAI, beira: 0.85 };","porta: SAI };"),
("  bloco(X0, 0, MARG.z1 - M.beira, ESC.x1, MARG.y, ESC.zLow, POLIDA, false);\n  bloco(X0, 0, Z0, X1 + 0.3, MARG.y, MARG.z1 - M.beira, POLIDA, false);\n",""),
])
