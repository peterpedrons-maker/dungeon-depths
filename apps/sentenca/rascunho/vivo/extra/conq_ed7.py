import re
f='tools/conquistas_icones.mjs'; s=open(f).read()
p=re.compile(r"  // Dado Cheio: [^\n]*\n  S17\(a\) \{\n.*?\n  \},\n",re.S)
assert p.search(s)
s=p.sub(lambda _:r'''  // Dado Cheio: o mesmo dado em três quartos, com os pontos todos acesos
  S17(a) {
    parede(a, ['#07060d', '#0e0b18', '#171226', '#221b36', '#302748'], { claro: 2.2, lx: 32, ly: 28, blocos: false });
    a.luz(32, 32, 30, '#25a0b8', 0.75, 7);
    // o cubo visto de cima a 30 graus: a aresta do tampo anda 2 para o lado e 1 para baixo; a de pé tem 25 (21 x raiz de 2 x cos 30)
    const [X, Y] = [31, 30]; // (o canto da frente; o cubo é simétrico entre as colunas 31 e 32)
    pousa(a, 31.5, 49, 27, 9);
    const L = (x) => (x <= X ? X - x : x - X - 1); // as colunas até o canto da frente
    const face = (x, y) => { const k = L(x); const m = (k + 1) >> 1; if (k > 20 || y < Y - 21 + m || y > Y + 25 - m) return -1; return y <= Y - m ? 0 : x <= X ? 1 : 2; };
    const pedra = [['#6a5c92', '#7466a0'], ['#403560', '#4a3e6e'], ['#241d3a', '#2a2244']];
    a.cada((x, y) => { const q = face(x, y); return q >= 0 ? pedra[q][ruido(x / 5, y / 4, 4 + q) > 0.55 ? 1 : 0] : face(x + 1, y) + face(x - 1, y) + face(x, y + 1) + face(x, y - 1) > -4 ? TINTA : null; });
    // os pontos: cinco no tampo, quatro à esquerda, um à direita; a mesma gema redonda, deitada em cada face (o círculo vira a elipse da face)
    const T = ['..OOOOOO..', '.Owwllcmo.', 'Owllccmmdo', '.olccmmdo.', '..oooooo..'];
    const E = ['.OO....', 'OwwOO..', 'OwwllO.', 'Owllcco', 'Ollccmo', 'Olccmmo', '.occmmo', '.ocmmdo', '..oomdo', '....oo.'];
    const D = ['....OO.', '..OOllo', '.Owwlco', 'Owwlcco', 'Owlccmo', 'Olccmmo', 'Occmmo.', 'ocmmdo.', 'omdoo..', '.oo....'];
    const P = [[T, 27, 11, 0], [T, 16, 17, 0], [T, 27, 17, 0], [T, 38, 17, 0], [T, 27, 23, 0], [E, 13, 24, 1], [E, 23, 29, 1], [E, 13, 37, 1], [E, 23, 42, 1], [D, 39, 33, 2]];
    // a luz que sai delas para a pedra (por baixo das gemas, para as facetas ficarem nítidas)
    for (const [g, x, y] of P) a.luz(x + g[0].length / 2, y + g.length / 2, 9, '#4fd0e2', 0.8, 5);
    // as arestas: as três da frente claras, as de trás um fio
    for (let k = 0; k <= 20; k++) for (const [x, l] of [[X - k, 0], [X + 1 + k, 1]]) {
      const m = (k + 1) >> 1;
      a.px(x, Y - m, l ? '#b0a0d8' : '#dccff8');
      a.px(x, Y - 21 + m, '#a090cc');
    }
    for (let k = 1; k < 25; k++) (a.px(X, Y + k, '#9c8cc6'), a.px(X + 1, Y + k, '#5c4e84'));
    const N = [{ O: R.ouro[4], o: R.ouro[2] }, { O: R.ouro[4], o: R.ouro[2] }, { O: R.ouro[3], o: R.ouro[1] }];
    for (const [g, x, y, q] of P) a.sprite(x, y, g, { ...N[q], w: '#ffffff', l: R.gema[6], c: R.gema[5], m: R.gema[4], d: R.gema[3] });
    // os cravos de latão nos sete cantos, como no dado do jogo
    for (const [x, y] of [[X, Y], [X, Y + 25], [X, Y - 21], [X - 20, Y - 10], [X + 20, Y - 10], [X - 20, Y + 14], [X + 20, Y + 14]]) a.sprite(x - 1, y - 1, ['.kk.', 'khlk', 'klmk', '.kk.'], { k: '#2a1a10', h: R.ouro[6], l: R.ouro[5], m: R.ouro[3] });
  },
''',s,1)
# a gema miuda deixou de existir
a0=s.index("  if (miuda) {"); a1=s.index("  if (oct <= r * 0.5) {",a0); s=s[:a0]+s[a1:]
s=re.sub(r"// \(`miuda`[^\n]*\n","",s,1).replace("function joia(dx, dy, r, miuda = false) {","function joia(dx, dy, r) {",1)
open(f,'w').write(s)
