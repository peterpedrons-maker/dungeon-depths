import re
m='tools/conquistas_motor.mjs'; s=open(m).read()
s=s.replace("const r = typeof cor === 'string' ? hex(cor) : cor;","if (typeof cor === 'function' && !(cor = cor(x, y))) return;\n    const r = typeof cor === 'string' ? hex(cor) : cor;")
s=s.replace("        const cl = [0, 0, 0];\n","        // a pedra lapidada: cada faceta tem o seu tom (a luz que entra e volta), sem sombra por cima\n        if (M.lapida) br = 0.1 + 0.5 * nl + 0.34 * hash(Math.round(n[0] * 6) + 3, Math.round(n[1] * 6), Math.round(n[2] * 6)) + (nl > 0.93 ? 0.22 : 0);\n        const cl = [0, 0, 0];\n")
s=s.replace("reflexo, d?: pontilhado }","reflexo, d?: pontilhado, lapida?: pedra lapidada }")
open(m,'w').write(s)
f='tools/conquistas_icones.mjs'; s=open(f).read()
def sub(a,b,n=1):
    global s
    assert a in s, a[:80]
    s=s.replace(a,b) if n==0 else s.replace(a,b,n)
def icon(id,body):
    global s
    p=re.compile(r"(  // [^\n]*\n)?  "+id+r"\(a\) \{\n.*?\n  \},\n",re.S)
    assert p.search(s),id
    s=p.sub(lambda _:body.strip('\n')+'\n',s,1)
# gemas
GM="gema: { r: R.gema, lapida: 1 }"
s=re.sub(r"gema: \{ r: R\.gema, [^\n]*?\}(?= \})",GM,s)
sub("lapida: 1 } }), { cx: 32, cy: 32, amb: 0.3 });\n    brilho(a, 26, 25, 3);","lapida: 1, t: (x, y) => (Math.hypot(x, y) < 6.3 ? (x - y < -3 ? 0.2 : x - y > 4 ? -0.1 : 0) : 0) } }), { cx: 32, cy: 32, amb: 0.3 });\n    brilho(a, 26, 25, 3);")
s=s.replace("const g = { gema: { r: R.gema, lapida: 1 } };","const g = { gema: { r: R.gema, lapida: 1 } };")
sub("a.disco(17, 18, 4.3","a.disco(17, 18, 4.3")
# pes claros demais
sub("{ m: 'ferro', f: em(cone(9, 5, 1.6, 0.5), 0, -21, 0) },\n      { m: 'ferro', f: em(cone(5, 2.4, 1.5, 0.3), 0, -18.4, 0) },","{ m: 'pe', f: uniao(em(cilindro(9.4, 1.1, 0.4), 0, -21.6, 0), em(cone(6.4, 2.4, 2, 0.3), 0, -18.8, 0)) },")
sub("mats({ ferro: { r: R.ferro, s: 0.5, t: manchas(0.12) }, ouro: { r: R.ouro, s: 0.6 }, brasa","mats({ pe: { r: R.ferro.slice(0, 6), t: manchas(0.12) }, ferro: { r: R.ferro, s: 0.5, t: manchas(0.12) }, ouro: { r: R.ouro, s: 0.6 }, brasa")
sub("{ m: 'ferro', f: uniao(em(cone(9, 6, 1.4, 0.4), 0, -23, 0), em(cone(5, 1.6, 2, 0.3), 0, -20, 0),","{ m: 'pe', f: uniao(em(cilindro(9.4, 1, 0.4), 0, -23.4, 0), em(cone(6, 1.6, 2.2, 0.3), 0, -20.4, 0)) },\n      { m: 'ferro', f: uniao(")
sub("mats({ ferro: { r: R.ferro, s: 0.5, t: manchas(0.1) }, ouro: { r: R.ouro, s: 0.7 }, peso","mats({ pe: { r: R.ferro.slice(0, 6), t: manchas(0.1) }, ferro: { r: R.ferro, s: 0.5, t: manchas(0.1) }, ouro: { r: R.ouro, s: 0.7 }, peso")
sub("a.luz(cx, cy, 34, '#a8d8f0', 0.55, 6);","a.luz(cx, cy, 34, '#a8d8f0', 0.34, 6);")
sub("mats({ c: { r: R.cobre, e: 0.12, s: 0.5, g: 12 } })","mats({ c: { r: R.cobre, s: 0.35, g: 12 } })")
icon('S06',r'''
  // As Testemunhas (cap. 3): três vultos de pontos de luz
  S06(a) {
    a.cada((x, y) => { const v = 2.4 - Math.hypot(x - 32, y - 24) / 13 + (ruido(x / 4, y / 4, 2) - 0.5) * 1.1 + (bayer(x, y) - 0.5) * 0.8; return ['#05070f', '#0a0f20', '#111a33', '#1b2748', '#28375e'][clamp(Math.floor(v), 0, 4)]; });
    a.luz(32, 24, 24, '#7a98d0', 0.6, 5);
    // a boca da galeria, na rocha
    a.cada((x, y) => { const e = Math.hypot((x - 32) / 25, (y - 41) / 34) + (ruido(x / 4, y / 4, 7) - 0.5) * 0.14; return e > 1.02 ? R.fria[clamp(Math.floor(1.7 + (ruido(x / 3, y / 3, 5) - 0.5) * 2 + (x + y < 50 ? 1 : 0)), 0, 3)] : e > 0.96 ? '#05070f' : null; });
    // cada vulto: a beira cerrada de pontos, o meio ralo (a silhueta é o que lê), mais claro do lado da luz
    const vulto = (cx, topo, k, cor, corpo, seed) => {
      const r = rng(seed);
      const f = (x, y) => {
        const [u, v] = [(x - cx) / k, (y - topo) / k];
        const cab = (Math.hypot(u / 0.82, (v - 6.4) / 1.04) - 6) * 0.9;
        const w = v - 12.4;
        const omb = w < 0 ? 9 : Math.abs(u) - (w < 1.6 ? 2.7 + w * 0.7 : Math.min(13, 4 + Math.sqrt(w - 1.6) * 4.3));
        return Math.min(cab, omb) * k;
      };
      a.cada((x, y) => {
        const d = f(x, y);
        if (d > 0.3) return f(x - 1, y) <= 0.3 || f(x + 1, y) <= 0.3 || f(x, y + 1) <= 0.3 ? '#05070f' : null;
        const beira = f(x - 1, y) > 0.3 || f(x + 1, y) > 0.3 || f(x, y - 1) > 0.3;
        const p = r();
        const luz = x < cx || f(x, y - 1) > 0.3 ? 1 : 0;
        if (beira) return cor[p < 0.1 ? 1 : luz ? 3 : 2];
        const cerca = d > -2.1 * k;
        if ((x + y) % 2 === 0 && p < (cerca ? 0.95 : 0.36)) return cor[cerca ? 1 + luz : p < 0.12 ? 1 : 0];
        return corpo;
      });
    };
    vulto(16, 22, 0.86, ['#26345a', '#4a5c88', '#7f92bc', '#b4c2de'], '#0c1328', 5);
    vulto(48, 22, 0.86, ['#26345a', '#4a5c88', '#7f92bc', '#b4c2de'], '#0c1328', 9);
    vulto(32, 25, 1.2, ['#4a5678', '#8f9ab0', '#d4d4cc', '#fffbe8'], '#10182e', 14);
    for (const [x, y] of [[24, 17], [38, 14], [31, 19], [43, 18], [27, 12], [34, 10], [20, 14]]) a.px(x, y, '#a9b6d0');
  },
''')
icon('S08',r'''
  // A Ordem (cap. 5): as lajes que caem uma depois da outra, no chão que é um espelho
  S08(a) {
    a.cada((x, y) => { const v = y < 46 ? 2.5 - Math.hypot(x - 22, y - 18) / 15 : 1.6 - (y - 46) / 16; return R.violeta[clamp(Math.floor(v + (ruido(x / 6, y / (y < 46 ? 6 : 1.4), 3) - 0.5) * 1.2 + (bayer(x, y) - 0.5) * 0.8), 0, 3)]; });
    // (cada uma encostada na seguinte: os ângulos são os de uma fila de lajes de 22 de alto, a 10 uma da outra)
    const A = [0.86, 0.624, 0.324, 0, 0];
    const lajes = A.map((an, i) => ({ m: 'p', q: 0.9, f: em(giraZ(em(caixa(1.6, 11.5, 5, 0.4), -1.6, 11.5, 0), -an), -19 + i * 10, -13, 0) }));
    const o = { cx: 30, cy: 33, yaw: -0.42, pitch: 0.16, amb: 0.2 };
    const mt = mats({ p: { r: R.violeta.slice(1), s: 0.2, t: manchas(0.12, 4) } });
    // o reflexo: as mesmas lajes de cabeça para baixo, apagadas e riscadas
    const esp = new Arte();
    esp.cada(() => '#ff00ff');
    volumes(esp, lajes, mt, { ...o, contorno: null });
    a.cada((x, y) => { if (y < 46) return null; const c = esp.get(x + (y % 3 === 0 ? 1 : 0), 93 - y); return c[0] === 255 && c[1] === 0 ? null : c.map((v, i) => v * 0.4 + [16, 12, 40][i]); });
    volumes(a, lajes, mt, o);
    // o vento de cada queda
    for (const [x, y, l] of [[11, 27, 5], [15, 21, 5], [21, 16, 5]]) { a.linha(x, y, x + l, y - l + 1, '#857cc0'); a.linha(x + 3, y + 1, x + l + 2, y - l + 3, '#3c3270'); }
  },
''')
icon('S09',r'''
  // O Silêncio (cap. 6): o sino que caiu da corda
  S09(a) {
    const pal = ['#0e0d10', '#1a181c', '#28252b', '#3a373e', '#57535a'];
    parede(a, pal, { claro: 2.8, lx: 20, ly: 16, blocos: false });
    chao(a, 46, ['#141216', '#2b282e', '#4a464c', '#77726f', '#a8a29f'], 2.9);
    pousa(a, 33, 51, 22, 4);
    // a corda partida, lá em cima
    for (let y = 7; y < 15; y++) { a.px(36, y, y % 3 ? '#a8a29f' : '#57535a'); a.px(37, y, y % 3 === 1 ? '#7c777c' : '#3a373e'); }
    for (const [x, y] of [[35, 15], [37, 15], [34, 16], [38, 16], [36, 16]]) a.px(x, y, '#a8a29f');
    const perfil = [[15.4, -13], [13.4, -10.4], [11.4, -5], [10.2, 1.5], [8.8, 6.6], [5.4, 10], [0, 11]];
    const t = (f) => giraZ(giraX(f, -0.12), 0.24);
    volumes(a, [
      { m: 'sino', f: t(casca(perfil, 1.2)) },
      { m: 'aro', f: t(uniao(em(toro(15.4, 1.5), 0, -13, 0), em(toro(12.1, 0.9), 0, -7.4, 0), em(toro(10.1, 0.8), 0, 4, 0))) },
      { m: 'aro', f: t(em(giraX(toro(2.9, 1.15), Math.PI / 2), 0, 14.2, 0)) },
      { m: 'po', f: em(aspero(elipse(22, 2.6, 13), 1, 3, 4), 1, -18.2, 0) },
    ], mats({ sino: { r: R.cinza, s: 0.4, g: 12, t: (x, y, z) => (ruido(x / 2.6, y / 2.6, z / 2.6) - 0.55) * 0.26 }, aro: { r: R.cinza.slice(1), s: 0.4, g: 12 }, po: { r: ['#2b282e', '#57535a', '#8a8582', '#c4beb6', '#f5f2ea'], t: manchas(0.2, 2) } }), { cx: 32, cy: 32, pitch: 0.18, amb: 0.18 });
    a.tracos([[33, 41], [35, 37], [33, 34], [36, 30], [35, 27]], '#111013'); // a rachadura
    a.tracos([[34, 41], [36, 37], [34, 34]], '#d3cec6');
  },
''')
icon('S11',r'''
  // A Casa Inteira: o corte da rocha, com as salas todas acesas
  S11(a) {
    a.cada((x, y) => ['#07070d', '#0d0e18', '#151726'][clamp(Math.floor(2.4 - (y - 7) / 26 + (bayer(x, y) - 0.5)), 0, 2)]);
    const beira = (x, y) => { const n = (ruido(x / 5, y / 5, 4) - 0.5) * 5; return y > 11.5 + n * 0.4 && x > 8 + n * 0.5 + Math.max(0, y - 42) * 0.8 && x < 56 + n * 0.5 - Math.max(0, y - 42) * 0.8 && y < 56 + n * 0.2; };
    a.cada((x, y) => {
      if (!beira(x, y)) return beira(x + 1, y) || beira(x, y + 1) || beira(x - 1, y) || beira(x, y - 1) ? TINTA : null;
      const b = !beira(x - 1, y) || !beira(x, y - 1);
      return R.pedra[b ? 6 : clamp(Math.floor(2.6 + (ruido(x / 6, y / 1.7, 6) - 0.5) * 2 - (y - 12) / 40), 1, 4)];
    });
    // [x, y (chão), largura, altura, teto (a = arco, r = reto), cores (fundo, meio, luz), o que há nela]
    const q = ['#8c3a18', '#d87c30', '#ffd070'];
    const salas = [
      [12, 24, 12, 8, 'r', ['#34607c', '#74aac4', '#e4f6fc'], 'poco'], [28, 23, 9, 7, 'a', q, 'fogo'], [41, 24, 11, 9, 'a', q, 'coluna'],
      [11, 37, 9, 8, 'a', q, 'mesa'], [24, 37, 15, 10, 'a', ['#7a4418', '#c89038', '#ffe49a'], 'livros'], [43, 37, 10, 8, 'r', ['#40584e', '#7c9c8a', '#d8f0e0'], 'prato'],
      [15, 48, 10, 8, 'a', ['#24407c', '#5c84cc', '#d0e4ff'], 'gente'], [29, 48, 9, 7, 'r', ['#1c5a3c', '#44a870', '#c8ffe0'], 'agua'], [41, 48, 8, 7, 'a', ['#40307c', '#7c68c4', '#dcd4ff'], 'coluna'],
    ];
    for (const [x, y, w, h] of [[23, 22, 6, 2], [36, 22, 6, 2], [46, 24, 2, 6], [38, 35, 6, 2], [19, 35, 6, 2], [16, 24, 2, 6], [24, 46, 6, 2], [37, 46, 5, 2], [33, 37, 2, 5], [31, 23, 2, 5], [21, 37, 0, 0]]) { a.rect(x, y, w, h, '#a8602c'); if (h === 2) a.rect(x, y, w, 1, '#5c2c18'); }
    a.rect(16, 11, 4, 6, '#74aac4');
    a.rect(17, 11, 2, 6, '#ffffff');
    for (const [x, y, w, h, t, c, o] of salas) {
      const den = (i, j) => i >= 0 && j >= 0 && i < w && j < h && !(t === 'a' && ((j === 0 && (i < 2 || i > w - 3)) || (j === 1 && (i < 1 || i > w - 2))));
      for (let j = -1; j < h; j++) for (let i = -1; i <= w; i++) {
        if (!den(i, j)) { if (den(i + 1, j) || den(i, j + 1) || den(i - 1, j)) a.px(x + i, y - h + j, j < 0 || i < 0 ? '#0d0b14' : '#0d0b14'); continue; }
        const d = Math.hypot(i - w / 2 + 0.5, (j - h * 0.62) * 1.25) / (w * 0.5);
        a.px(x + i, y - h + j, c[d < 0.42 ? 2 : d < 0.84 ? 1 : 0]);
      }
      a.rect(x, y, w, 1, '#a09bac');
      const [m, S] = [x + (w >> 1), '#1a1012'];
      if (o === 'fogo') (a.rect(m - 1, y - 3, 3, 1, S), a.rect(m, y - 2, 1, 2, S), a.rect(m, y - 5, 1, 2, '#ff5a1f'));
      if (o === 'coluna') for (const i of [2, w - 3]) a.rect(x + i, y - h + 2, 1, h - 2, S);
      if (o === 'mesa') (a.rect(m - 2, y - 3, 5, 1, S), a.rect(m - 2, y - 2, 1, 2, S), a.rect(m + 2, y - 2, 1, 2, S));
      if (o === 'livros') for (const i of [2, 3, 4, 10, 11, 12]) a.rect(x + i, y - 5 + (i % 2), 1, 5 - (i % 2), i % 3 ? '#7a2a18' : S);
      if (o === 'prato') (a.rect(m, y - 5, 1, 5, S), a.rect(m - 3, y - 5, 7, 1, S), a.rect(m - 3, y - 3, 2, 1, S), a.rect(m + 2, y - 4, 2, 1, S));
      if (o === 'gente') for (const i of [2, 5, 7]) (a.rect(x + i, y - 3, 1, 3, '#0a1430'), a.px(x + i, y - 4, '#ffffff'));
      if (o === 'agua') a.rect(x, y - 1, w, 1, '#e4fff0');
    }
  },
''')
icon('S17',r'''
  // Dado Cheio: o dado com todos os furos cheios de gema
  S17(a) {
    parede(a, ['#0b0912', '#14101e', '#1f192c', '#2d253e', '#3d3352'], { claro: 2.4, lx: 30, ly: 26 });
    a.luz(32, 31, 31, '#4fd0e2', 0.65, 7);
    pousa(a, 33, 53, 19, 3.4);
    const L = 14;
    const q = 7.2;
    // [face, u, v, raio]: cinco no tampo, quatro à esquerda, uma grande à direita
    const P = [...[[-q, -q], [q, -q], [0, 0], [-q, q], [q, q]].map(([x, z]) => [x, L, z, 3.1]), ...[[-6.4, -6.4], [6.4, -6.4], [-6.4, 6.4], [6.4, 6.4]].map(([x, y]) => [x, y, L, 3.5]), [L, 0, 0, 6]];
    const vira = (f, x, y) => (y === L ? f : x === L ? giraZ(f, -Math.PI / 2) : giraX(f, Math.PI / 2));
    volumes(a, [
      { m: 'corpo', f: caixa(L, L, L, 1.4) },
      { m: 'ouro', f: uniao(...[1, -1].flatMap((i) => [1, -1].flatMap((j) => [1, -1].map((k) => em(esfera(2.1), i * (L - 0.9), j * (L - 0.9), k * (L - 0.9)))))) },
      ...P.map(([x, y, z, r]) => ({ m: 'aro', q: 9, f: em(vira(cilindro(r + 0.9, 0.5), x, y), x, y, z) })),
      ...P.map(([x, y, z, r]) => ({ m: r > 5 ? 'gemona' : 'gema', q: 9, f: em(vira(r > 5 ? gemaGeo(r, 0.9) : elipse(r, r * 0.6, r), x, y), x, y, z) })),
    ], mats({ corpo: { r: ['#0e0b16', '#1a1526', '#282038', '#3a3052', '#54476e', '#78699a'], s: 0.2, t: (x, y, z) => (ruido(x / 3, y / 3, z / 3) - 0.5) * 0.14 }, ouro: { r: R.ouro, s: 0.6 }, aro: { r: ['#5e4018', '#a87a28', '#d4ac4e'] }, gemona: { r: R.gema, lapida: 1 }, gema: { r: R.gema.slice(1), amb: 0.3, s: 0.5, g: 14, e: 0.1 } }), { cx: 32, cy: 32, yaw: 0.72, pitch: 0.58, amb: 0.3 });
    for (const [x, y] of [[13, 16], [51, 15], [54, 34], [10, 38], [47, 9]]) a.px(x, y, '#96f0f8');
  },
''')
sub("a.linha(29, 33, 34, 38, V, 2);\n    a.linha(34, 33, 29, 38, V, 2);","for (let k = 0; k < 40; k++) a.px(32 + Math.cos(k / 6.36) * (6.2 + (k % 13 === 0 ? 0.6 : 0)), 35.5 + Math.sin(k / 6.36) * 6, V);\n    a.disco(32, 35.5, 1.2, V);")
sub("o laço e a cruz","o laço em volta da sala que falta")
sub("[31, 23], [32, 26], [32, 29], [32, 32]]","[31, 23], [32, 26]]")
sub("glifo(a, gl('livro'), 44, 33, { s: 2, h: 4, r: 0.4,","glifo(a, gl('livro'), 44, 34, { s: 3, h: 5, r: 0.4,")
sub("return raio && d < 36 && 1.05 - d / 38 > bayer(x, y) * 0.75 ? '#7a5420' : null;","return raio && d < 36 ? (d < 27 ? '#6a4a20' : d < 31 ? '#4a3420' : '#33261e') : null;")
# S24
sub("""    const frases = [['nos', 'ver', 'caminho'], ['voce', 'dizer', 'sentenca']];
    frases.forEach((f, j) => f.forEach((id, i) => glifo(a, gl(id), 18 + i * 14, 25 + j * 14, { s: 4, h: 6, r: 1, cor: j === 0 && i === 1 ? '#a8321a' : '#2c1c18', moldura: j === 0 && i === 1 ? '#a8321a' : '#6a4836' })));""",
"""    // (os verbos: sem moldura, cada um se lê inteiro)
    const frases = [['ver', 'dizer', 'acender'], ['contar', 'seguir', 'escrever']];
    frases.forEach((f, j) => f.forEach((id, i) => glifo(a, gl(id), 18 + i * 14 - (id === 'dizer' ? 2 : 0), 25 + j * 14, { s: 5, r: 1, cor: id === 'acender' ? '#b8321a' : '#2c1c18' })));""")
icon('S25',r'''
  // Sem Sotaque: o sino de mão, de ouro, num toque limpo
  S25(a) {
    parede(a, R.pedra, { claro: 2.2, lx: 30, ly: 26, r: 38 });
    a.luz(32, 32, 30, '#f0c860', 0.55, 6);
    // o som: os arcos dos dois lados, inteiros
    for (const [r, c] of [[19, '#f0d880'], [23.5, '#a87a28']]) a.cada((x, y) => { const [dx, dy] = [x - 32, y - 38]; const d = Math.hypot(dx, dy); return Math.abs(d - r) < 0.62 && Math.abs(dy + 1) < r * 0.5 ? c : null; });
    const perfil = [[13, -13], [11, -10.4], [9.4, -5], [8.4, 1], [6.8, 5.6], [3.6, 8], [0, 8.6]];
    const t = (f) => em(giraZ(f, -0.22), 0, -3, 0);
    volumes(a, [
      { m: 'ouro', f: t(casca(perfil, 1.1)) },
      { m: 'aro', f: t(uniao(em(toro(12.9, 1.4), 0, -13, 0), em(toro(9.8, 0.8), 0, -5.6, 0), em(toro(7.8, 0.7), 0, 4, 0))) },
      { m: 'aro', f: t(em(cone(3, 1.8, 1, 0.3), 0, 10, 0)) },
      { m: 'pau', f: t(uniao(em(cone(1.7, 2.5, 4.4, 0.5), 0, 15, 0), em(esfera(2.7), 0, 20, 0))) },
      { m: 'aro', f: t(em(esfera(3), 1.6, -16, 0)) },
    ], mats({ ouro: { r: R.ouro, s: 0.9, g: 18 }, aro: { r: R.ouro.slice(1), s: 0.6, g: 14 }, pau: { r: ['#2a120a', '#4e2414', '#7e3c1e', '#b0602e', '#dc944c', '#ffc888'], s: 0.4 } }), { cx: 32, cy: 33, pitch: 0.14, amb: 0.28 });
    brilho(a, 26, 33, 3, '#ffffff', '#fff0a8');
  },
''')
# S30 plateia
a0=s.index("    // as fileiras: as de trás na luz"); a1=s.index("  },\n",a0)
s=s[:a0]+r'''    // as fileiras: as de trás ainda na luz, as da frente quase pretas, só com o fio de luz em cima da cabeça e dos ombros
    const fila = (cs, r, corpo, luz) => {
      const um = ([cx, cy], x, y) => { const [u, v] = [x - cx, y - cy]; const w = v - r - 0.4; return Math.hypot(u / 0.86, v) <= r + 0.2 || (Math.abs(u) <= r * 0.42 && v > 0) || (w >= 0 && Math.abs(u) <= Math.min(r * 1.75, r * 0.6 + Math.sqrt(w) * r * 0.62)); };
      const den = (x, y) => cs.some((c) => um(c, x, y));
      for (const c of cs) a.cada((x, y) => { if (!um(c, x, y)) return um(c, x, y + 1) || um(c, x + 1, y) || um(c, x - 1, y) ? TINTA : null; return !um(c, x, y - 1) || (y < c[1] + r && !um(c, x - 1, y)) ? luz : corpo; });
      return den;
    };
    fila([[12, 35], [22, 34], [32, 35], [42, 34], [52, 35]], 3.4, '#4a2418', '#ffce7c');
    fila([[17, 43], [32, 44], [47, 43]], 5, '#241016', '#d8843c');
    fila([[8, 52], [25, 53], [40, 53], [56, 52]], 5.6, '#0c0910', '#7a4028');
'''+s[a1:]
sub("  susto: [","  sustinho: ['.###.......###.', '#...#.....#...#', '..###..#..###..', '.#ww.#.#.#ww.#.', '.#wkw#.#.#wkw#.', '.#ww.#.#.#ww.#.', '..###.###.###..', '.....#####.....', '.....#ooo#.....', '.....#ooo#.....', '.....#####.....'],\n  susto: [")
sub("const fx = x + ((N - 23) >> 1);","const fx = x + ((N - f[0].length) >> 1);")
sub("for (let i = 0; i < 23; i++) { const c = f[j][i];","for (let i = 0; i < f[j].length; i++) { const c = f[j][i];")
sub("dado(a, 21, 27, 'susto', { N: 25, p: 4,","dado(a, 22, 31, 'sustinho', { N: 21, p: 4,")
sub("const [u, v] = [(x - 32) / 21, (y - 35) / 18.5];","const [u, v] = [(x - 32) / 22, (y - 37) / 18];")
sub("Math.floor(4 - Math.hypot(x - 18, y - 12) / 26","Math.floor(5.2 - Math.hypot(x - 18, y - 12) / 26")
sub("if (k < 9 && y < 36)","if (k < 9 && y < 38)")
sub("[[23, 11, 9], [30, 8, 11], [38, 10, 9], [45, 13, 8], [17, 17, 7]]","[[25, 12, 11], [32, 8, 14], [39, 11, 12], [46, 17, 8], [18, 19, 7]]")
sub("for (let x = 8; x < 57; x++) for (let y = 40;","for (let x = 8; x < 57; x++) for (let y = 38;")
# S35
sub("(OS CONTÁVEIS · ESCREVER · -DO, a marca do que foi feito: «está escrito»)","(OS CONTÁVEIS · ESCREVER)")
sub("const q = [['contaveis', 18], ['escrever', 32], ['resultado', 46]];\n    for (const [id, x] of q) glifo(a, gl(id), x, 28, { s: 4, h: 6, r: 1.2,","const q = [['contaveis', 22], ['escrever', 43]];\n    for (const [id, x] of q) glifo(a, gl(id), x, 28, { s: 6, h: 8, r: 1.45, w: 2, wf: 2,")
sub("for (const y of [17, 39])","for (const y of [16, 40])")
# S37
sub("      { m: 'p3', f: em(caixa(40, 1, 40), 0, -12, 0) },\n","")
sub(".filter((o) => o.f && o !== null && true).map((o, i) => (i === 4 ? { ...o, f: menos(o.f, cilindro(18.5, 40)) } : o))","")
sub("p3: { r: R.fria.slice(0, 5), t: manchas(0.2, 3), e: -0.08 }","p3: { r: R.fria.slice(0, 5), t: manchas(0.2, 3), e: -0.04 }")
sub("{ m: 'p3', f: pedras(17, 1.4, 12, -18, 0.5) }","{ m: 'p3', f: comum(pedras(17, 1.4, 12, -18, 0.5), (x, y, z) => Math.hypot(x, z) - 17.2) }")
open(f,'w').write(s)
