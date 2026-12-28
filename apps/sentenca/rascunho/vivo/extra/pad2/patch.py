import re
P='/tmp/claude-0/s/744101831698/scratchpad/pad2/'
s=open(P+'script_antes.mjs').read()
def r(a,b,n=None):
    global s
    c=s.count(a)
    assert c>=1 and (n is None or c==n),(c,a[:120])
    s=s.replace(a,b)
def corpo(nome,novo,coment=None):
    global s
    i=s.index('  '+nome+'(a) {'); j=s.index('\n  },\n',i)+6
    if coment:
        k=s.rfind('\n',0,i-1)+1; i=k; novo='  // '+coment+'\n'+novo
    s=s[:i]+novo.strip('\n')+'\n'+s[j:]
def dentro(nome,a,b):
    global s
    i=s.index('  '+nome+'(a) {'); j=s.index('\n  },\n',i)+6
    t=s[i:j]; assert a in t,(nome,a[:100]); s=s[:i]+t.replace(a,b)+s[j:]
# o dado
i=s.index('// ── o rosto do dado em 23 x 16'); j=s.index('const j3 = (o)'); j=s.index('\n',j)+1
s=s[:i]+open(P+'novo_dado.js').read()+s[j:]
# a sprite repetida: fica uma, na classe, que aceita função
i=s.index('Arte.prototype.sprite = function'); j=s.index('};\n',i)+3
s=s[:i]+s[j:]
# as peças
i=s.index('// o traço a giz feito à mão'); j=s.index('const mats = (o) => o;')
s=s[:i]+"// o traço a giz feito à mão: falha e afina; o mesmo giz em todos\nconst gizado = (seed) => (x, y) => { const h = hash(x, y, seed); return h > 0.42 ? '#fffaf0' : h > 0.1 ? '#e2ddd0' : '#b4afb0'; };\n"+s[j:]
i=s.index('// a face de frente, enchendo a moldura'); j=s.index('// ── OS ECOS DE PERTO')
s=s[:i]+open(P+'novo_face.js').read()+'\n'+open(P+'novo_resto.js').read()+'\n'+s[j:]
s=s.replace('OS ECOS DE PERTO (S25)','OS ECOS DE PERTO (S25)')
for n,t in [('S12','#3f8a78'),('S13','#8a7a94'),('S14','#6a50b0'),('S15','#3f6ea0'),('S16','#a0584c')]:
    i=s.index('  '+n+'(a) {'); m=re.compile(r"face\(a, \[[^\]]*\], ").search(s,i); s=s[:m.start()]+"face(a, '"+t+"', "+s[m.end():]
s=s.replace(', veio: 0.02','')
# a chama, sempre do mesmo fogo
s=re.sub(r", \{ cores: \['#[^\]]*\] \}\);",");",s)
r("const { lado = 1, cores = FOGO, dobra = 0 } = o;\n","const { lado = 1, dobra = 0 } = o;\n")
r("suave(P.map(([u, v])","suave(CHAMA.map(([u, v])"); r(", 1), cores[i]));",", 1), FOGO[i]));")
m=re.search(r"  const P = (\[\[-0\.24, 0\].*?\]);\n",s); pts=m.group(1); s=s.replace(m.group(0),''); r("function chama(a,","const CHAMA = "+pts+";\nfunction chama(a,")
corpo('S03',"""
  S03(a) {
    parede(a, R.pedra, { claro: 2.8, lx: 26, ly: 18 });
    chao(a, 47, R.pedra, 3);
    pousa(a, 33, 51, 21, 4);
    caderno(a, 19, 13, 30, 39, 5);
  },""")
i6=s.index('  S06(a) {'); j6=s.index('\n  },\n',i6)
t6=s[i6:j6]
assert t6.count("['#26345a', '#4a5c88', '#7f92bc', '#b4c2de'], '#0c1328'")==2
t6=t6.replace("['#26345a', '#4a5c88', '#7f92bc', '#b4c2de'], '#0c1328'","['#22356a', '#4a669e', '#86a2d4', '#bcd0f4'], '#0c1328'").replace("['#4a5678', '#8f9ab0', '#d4d4cc', '#fffbe8'], '#10182e'","['#3a5496', '#7d9cda', '#c4d8fb', '#f4f9ff'], '#10182e'")
s=s[:i6]+t6+s[j6:]
corpo('S17',"""
  S17(a) {
    parede(a, R.pedra, { claro: 3.6, lx: 40, ly: 26, r: 50 });
    a.luz(34, 32, 30, '#25a0b8', 0.7, 7);
    pousa(a, 32, 55, 23, 3);
    dado(a, 17, 19, { N: 36, gemas: { frente: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], tampo: [[-1, 0], [1, 0]], lado: [[0, 0]] } });
  },""","Dado Cheio: o mesmo dado, com as gemas no lugar do rosto")
dentro('S19',"""    volumes(a, [{ m: 'gema', f: octa(6, 7.4) }], mats({ gema: { r: R.gema, lapida: 1 } }), { cx: 33, cy: 27, amb: 0.35, pitch: 0.12 });
    brilho(a, 30, 24, 2);""","""    pousa(a, 33, 34, 7, 1.6);
    a.cada((x, y) => joia(x - 32.5, y - 27.5, 6)); // (a mesma gema das faces)
    for (const [x, y] of [[31, 25], [30, 26], [30, 25]]) a.px(x, y, '#ffffff');""")
# S20
dentro('S20',"      let v = 5.4 - (y - y0) / 26 + (ruido(x / 6, y / 6, 3) - 0.5) * 1.6;","      let v = 5.4 - (y - y0) / 26;")
dentro('S20',"return R.papel[clamp(Math.floor(v), 1, 6)];","return papel(x, y, v);")
i=s.index("    // a letra dela: riscos miúdos"); j=s.index("  },\n",i)
s=s[:i]+"""    const linha = (y, u0, u1, seed) => letra(a, x0 + k(y) + u0, x0 + k(y) + u1, y, seed);
    [[14, 6, 25], [17, 5, 26], [20, 6, 24], [23, 5, 17]].forEach(([y, p, q], i) => linha(y, p, q, i + 1));
    linha(50, 5, 16, 11);
    // o desenho: o braseiro do jogo, com a chama a vermelho
    const bx = x0 + 14 + k(37);
    const b = braseiro(bx, 34, 6.6);
    a.tracos([...b, b[0]], PENA[0]);
    a.tracos([[bx - 3, 32], [bx - 4, 30], [bx - 1, 26], [bx + 1, 29], [bx + 3, 28], [bx + 3, 32]], VERMELHO);
    a.px(bx, 31, VERMELHO);
    a.px(bx, 32, VERMELHO);
"""+s[j:]
# S21
dentro('S21',"(x, y) => R.couro[y > 48 ? 2 : 3]);","(x, y) => couro(x, y, y > 48 ? 2.4 : 3.6));\n    for (const m of [0, 1]) for (let i = 0; i < 6; i++) for (let j = 0; j < 6 - i; j++) a.px(m ? 56 - i : 7 + i, 51 - j + Math.round(i * 0.12), i + j === 5 ? R.ouro[2] : i === 1 && j === 1 ? R.ouro[6] : R.ouro[3]); // as cantoneiras da capa")
dentro('S21',"a.rect(x, y, w, h, R.papel[c]);","a.cada((i, j) => (i >= x && i < x + w && j >= y && j < y + h ? papel(i, j, c + 0.6) : null));")
dentro('S21',"for (let j = 2; j < h - 3; j += 3) for (let i = 1; i < w - 2; i++) if (hash(i, j, x) > 0.3) a.px(x + i, y + j, '#7a5a42');","for (let j = 2; j < h - 3; j += 3) letra(a, x + 1, x + w - 1, y + j, x + j);")
dentro('S21'," + (ruido(x / 5, y / 5, 3) - 0.5) * 0.9","")
dentro('S21',"return R.papel[clamp(Math.floor(v), 0, 6)];","return papel(x, y, v);")
i=s.index("    const esc = (x0, x1, dy, s)"); j=s.index("\n",i)+1
s=s[:i]+"    const esc = (x0, x1, dy, s) => letra(a, x0, x1, dy, dy + s * 40, topo);\n"+s[j:]
dentro('S21',"'#b0482a'","VERMELHO"); dentro('S21',"'#8a2c1c'","VERMELHO")
dentro('S21',"for (let j = 0; j < 9; j++) (a.px(31, 46 + j, '#d4404c'), a.px(32, 46 + j, '#8c1a2c'));","for (let j = 0; j < 9; j++) for (let i = 0; i < 3; i++) if (j < 8 || i !== 1) a.px(31 + i, 47 + j, FITA[i === 2 ? 1 : 0]);")
# S22, S24, S10
i=s.index("  S22(a) {"); m=re.compile(r"let v = 4\.9 - \(x \+ y - 40\) / 45 \+ \(ruido\(x / 7, y / 7, 3\) - 0\.5\) \* 1\.8;").search(s,i); s=s[:m.start()]+"let v = 4.9 - (x + y - 40) / 45;"+s[m.end():]
dentro('S22',"return R.papel[clamp(Math.floor(v), 1, 6)];","return papel(x, y, v);")
dentro('S22',"const T = '#5a3c2c';","const T = PENA[0];"); dentro('S22',"const V = '#c4302a';","const V = VERMELHO;")
dentro('S24'," + (ruido(x / 6, y / 6, 2) - 0.5) * 1.1",""); dentro('S24',"return R.papel[clamp(Math.floor(v), 1, 6)];","return papel(x, y, v);")
dentro('S24',"id === 'acender' ? '#b8321a' : '#2c1c18'","id === 'acender' ? VERMELHO : PENA[0]")
dentro('S10',"+ (ruido(x / 5, v / 5, 3) - 0.5) * 1.1",""); dentro('S10',"return R.papel[clamp(Math.floor(t), 0, 6)];","return papel(x, v, t);")
# S07 e S35: a talha
dentro('S07',"cor: '#f6ecd0', moldura: '#efe2bd', sulco: '#1b1712'","...TALHA"); dentro('S35',"cor: '#fff4d0', moldura: '#e8d6a8', sulco: '#1a1012'","...TALHA")
# S23
i=s.index("    // os raios atrás dele"); j=s.index("  },\n",i)
s=s[:i]+"""    // os raios, a sair de trás dele: dezasseis iguais, com uma folga escura à volta do cubo
    const [X, Y, N] = [19, 21, 31];
    const { onde } = cubo(X, Y, N);
    const perto = (x, y) => { for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) < 4 && onde(x + i, y + j)) return true; return false; };
    a.cada((x, y) => {
      if (perto(x, y)) return '#1a100e';
      const an = (Math.atan2(y - 31.5, x - 31.5) / (Math.PI * 2)) * 16;
      const d = Math.max(Math.abs(x - 31.5), Math.abs(y - 31.5));
      return Math.abs(an - Math.round(an)) < 0.25 ? (d > 22 ? '#e0a038' : '#f0b84c') : d > 22 ? '#7a4a18' : '#8c581e';
    });
    dado(a, X, Y, { N, expr: 'alegria' });
"""+s[j:]
# S26
i=s.index("    dado(a, 9, 24, 'nao'"); j=s.index("  },\n",i)
s=s[:i]+"""    dado(a, 15, 23, { expr: 'curioso' });
    // o balão dele, com a marca PERGUNTA
    balao(a, 35, 8, 20, 13, [[43, 21], [38, 26], [39, 21]], 'giz');
    glifo(a, gl('perg'), 45, 17, { s: 5, r: 1.45, w: 1, cor: '#141a30' });
"""+s[j:]
dentro('S26',"pousa(a, 27, 53, 18, 3);","pousa(a, 30, 55, 23, 3);"); dentro('S26',"a.luz(24, 34, 28,","a.luz(28, 30, 32,")
# S27, S35: o giz
i=s.index("    volumes(a, [{ m: 'giz', f: menos("); j=s.index("\n",i)+1
s=s[:i]+"    bastao(a, 47.5, 15.5, -0.95, 9.5);\n"+s[j:]
i=s.index("    volumes(a, [{ m: 'giz', f: giraY("); j=s.index("\n",i)+1
s=s[:i]+"    bastao(a, 33, 46, Math.PI / 2, 7, { deitado: 0.35, pitch: 0.4 });\n"+s[j:]
# S28
i=s.index("    // o do eco, atrás"); j=s.index("  },\n",i)
s=s[:i]+"""    // o do eco, atrás: um balão de pontos de luz
    balao(a, 26, 8, 30, 26, [[51, 34], [53, 41], [43, 34]], 'eco');
    a.luz(41, 20, 17, '#c4d4f8', 0.35, 4);
    glifo(a, gl('bom'), 41, 21, { s: 5, h: 9, r: 1.45, w: 1, wf: 1, cor: '#fffdf0', moldura: '#c4d0e8' });
    // o dele, na frente: cheio de giz
    balao(a, 8, 28, 29, 22, [[21, 50], [12, 56], [14, 50]], 'giz');
    glifo(a, gl('amigo'), 23, 39, { s: 5, h: 8, r: 1.45, w: 1, wf: 1, cor: '#141a30', moldura: '#2c3a68' });
"""+s[j:]
# S29
dentro('S29',"const g = gizado(9, c, '#f0e8d2', '#d2c8ac');","const g = gizado(9);"); dentro('S29',"const c = '#fffbec';","const c = '#fffaf0';")
i=s.index("    // o braseiro a giz, com o fogo aceso"); j=s.index("    a.linha(11, 49, 52, 49",i)
s=s[:i]+"""    // o braseiro a giz, com o fogo aceso
    const b = 44;
    chama(a, b, 33, 13, 17);
    a.poli(braseiro(b + 0.5, 32, 8.5).map(([x, y]) => [x, y]), g);
"""+s[j:]
# S30: o mesmo giz
dentro('S30',"const c = '#fffbe8';","const c = gizado(9);")
# as madeiras e as pedras
dentro('S31',"['#140a08', '#28150f', '#40241a', '#5a3626', '#784c34', '#986848']","MADEIRA")
dentro('S33',"['#28150f', '#5a3626', '#784c34', '#a87048', '#e0a468'][clamp(Math.floor((tabua ? 0.3 : 2.4) + (1 - t) * 2 + (ruido(x, y / 6) - 0.5)), 0, 4)]","MADEIRA[clamp(Math.floor((tabua ? 1.8 : 4.2) + (1 - t) * 2 + (ruido(x, y / 6) - 0.5)), 1, 6)]")
dentro('S33',", junta: 9",""); dentro('S32',"{ claro: 2.4, lx: 24, ly: 18, junta: 11 }","{ claro: 4, lx: 30, ly: 18, r: 50 }")
dentro('S26',"claro: 2.4, lx: 24, ly: 20","claro: 3.6, lx: 22, ly: 18")
# S32
i=s.index("    dado(a, 13, 21, 'teima'"); j=s.index("    // a poeira das cinquenta pancadas",i)
s=s[:i]+"""    a.luz(30, 26, 32, '#a0a0d0', 0.6, 5);
    const [X, Y, N] = [18, 20, 34];
    dado(a, X, Y, { N, expr: 'desconfia' });
    // as rachaduras: o dado é o mesmo, só mais batido
    const K = '#050308';
    for (const l of [[[X + 21, Y + 33], [X + 19, Y + 30], [X + 22, Y + 28], [X + 21, Y + 27]], [[X, Y + 22], [X + 3, Y + 24], [X + 2, Y + 27], [X + 5, Y + 28]]]) (a.tracos(l.map(([x, y]) => [x + 1, y]), '#5c5676'), a.tracos(l, K));
    // o curativo: um pano só, dobrado na aresta de cima, a descer um pouco pela testa
    const { onde } = cubo(X, Y, N);
    const pano = (x, y) => { const o = onde(x, y); if (!o || o[1] < 12 || o[1] > 21) return 0; return o[0] === 'tampo' ? (o[3] <= 8 ? 2 : 0) : o[0] === 'frente' && o[2] <= 5 ? 1 : 0; };
    a.cada((x, y) => {
      const p = pano(x, y);
      if (!p) return pano(x + 1, y) || pano(x - 1, y) || pano(x, y + 1) || pano(x, y - 1) ? K : null;
      const [, u, v, k] = onde(x, y);
      if (p === 1 && v === 0) return '#fffaf0';
      if ((u === 13 || u === 20) && (p === 1 ? v % 2 : k % 2)) return '#a8322c'; // (a costura)
      return R.papel[p === 2 ? 5 : v === 5 ? 3 : 4];
    });
"""+s[j:]
dentro('S32',"pousa(a, 33, 53, 20, 3.4);","pousa(a, 30, 54, 23, 3);")
# S34
dentro('S34',"[[25, 12, 11], [32, 8, 14], [39, 11, 12], [46, 17, 8], [18, 19, 7]]","[[19, 9, 6], [25, 7, 9], [31, 8, 8], [37, 9, 8], [43, 8, 8]]")
i=s.index("    dado(a, 22, 31, 'sustinho'"); j=s.index("\n",i)+1
s=s[:i]+"    dado(a, 20, 24, { N: 29, expr: 'medo' });\n"+s[j:]
open(P+'novo.mjs','w').write(s)
D='/home/user/dungeon-depths/apps/sentenca'
t=s.replace("join(dirname(fileURLToPath(import.meta.url)), '..')","'"+D+"'").replace("join(RAIZ, 'loja/conquistas')","'"+P+"out'")
open(P+'prev.mjs','w').write(t)
# o que ficou sem uso
i=s.index('// A pedra lapidada das gemas (a coroa'); j=s.index('const octa ='); j=s.index('\n',j)+1
s=s[:i]+s[j:]
s=re.sub(r"const GIZ = '[^']*';\n","",s)
s=re.sub(r"        // a pedra lapidada: cada faceta.*\n        if \(M\.lapida\).*\n","",s); s=s.replace(', lapida?: pedra lapidada','')
open(P+'novo.mjs','w').write(s)
