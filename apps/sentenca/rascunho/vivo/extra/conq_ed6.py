f='tools/conquistas_icones.mjs'; s=open(f).read()
def sub(a,b):
    global s
    assert a in s, a[:90]
    s=s.replace(a,b,1)
sub("function joia(dx, dy, r) {","// (`miuda` = a do dado em três quartos, com uns 7 pixels: menos tons e o aro mais grosso, para não virar farelo)\nfunction joia(dx, dy, r, miuda = false) {")
sub("  if (oct <= r * 0.5) {","""  if (miuda) {
    if (oct <= r) return dx + dy < -r * 0.5 ? g[7] : dx + dy < r * 0.25 ? g[5] : dx + dy < r * 0.85 ? g[4] : g[3];
    return oct <= r + 1.9 ? (luz > 0.3 ? R.ouro[5] : luz > -0.6 ? R.ouro[3] : R.ouro[2]) : null;
  }
  if (oct <= r * 0.5) {""")
sub("* 6, ((v - pv) / rg) * 6, 6) ?? '';","* 6, ((v - pv) / rg) * 6, 6, true) ?? '';")
a0=s.index("            const [m, n] = [1 - Math.abs(u)"); a1=s.index("          }\n",a0)
s=s[:a0]+"            c = pedra[f][ruido(u * 3 + f * 9, v * 3, 4) > 0.55 ? 1 : 0];\n"+s[a1:]
sub("[['#5b4d80', '#66578e'], ['#2f2748', '#372e54'], ['#191427', '#1f1930']]","[['#6a5c92', '#7466a0'], ['#40356080'.slice(0, 7), '#4a3e6e'], ['#241d3a', '#2a2244']]")
sub("['#40356080'.slice(0, 7), '#4a3e6e']","['#403560', '#4a3e6e']")
sub("const rg = 4.1 / (e / 2); // (o raio da gema, igual em todas: 4,1 pixels do lado verdadeiro)","const rg = 3.7 / (e / 2); // (o raio da gema, igual em todas: 3,7 pixels do lado verdadeiro)")
sub("const q = 0.52;","const q = 0.54;")
a0=s.index("    // as arestas da frente, nítidas, e o contorno"); a1=s.index("    const den = (x, y) => onde(x, y) !== null;",a0)
s=s[:a0]+"""    // as arestas, nítidas: as três da frente claras, as de fora só um fio
    const [X, Y] = [31, Math.round(cy + ey)]; // (o canto da frente)
    for (let k = 0; k <= 20; k++) for (const [x, l] of [[X - k, 0], [X + 1 + k, 1]]) {
      const y = Y - ((k + 1) >> 1);
      a.px(x, y, l ? '#b0a0d8' : '#d6c8f4');
      a.px(x, y + 25, l ? '#181328' : '#2a2244');
      a.px(x, y - 21 + ((k + 1) >> 1) * 2, '#a090cc');
    }
    for (let k = 1; k < 25; k++) (a.px(X, Y + k, '#9484bc'), a.px(X + 1, Y + k, '#5c4e84'));
"""+s[a1:]
sub("    // a luz que sai de cada gema\n    const tela","""    // os cravos de latão nos sete cantos, como no dado do jogo
    for (const [x, y] of [[X, Y], [X, Y + 25], [X, Y - 21], [X - 20, Y - 10], [X + 20, Y - 10], [X - 20, Y + 14], [X + 20, Y + 14]]) a.sprite(x - 1, y - 1, ['.kk.', 'khlk', 'klmk', '.kk.'].map((l) => l), { k: '#2a1a10', h: R.ouro[6], l: R.ouro[5], m: R.ouro[3] });
    // a luz que sai de cada gema
    const tela""")
sub("a.luz(x, y, 7, '#4fd0e2', 0.5, 4);","a.luz(x, y, 8, '#4fd0e2', 0.42, 4);")
open(f,'w').write(s)
