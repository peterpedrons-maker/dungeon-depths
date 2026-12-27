import re
f='tools/conquistas_icones.mjs'; s=open(f).read()
def sub(a,b):
    global s
    assert a in s, a[:90]
    s=s.replace(a,b,1)
def icon(id,body):
    global s
    p=re.compile(r"  // [^\n]*\n  "+id+r"\(a\) \{\n.*?\n  \},\n",re.S)
    assert p.search(s),id
    s=p.sub(lambda _:body.strip('\n')+'\n',s,1)
icon('S09',r'''
  // O Silêncio (cap. 6): o sino amarrado
  S09(a) {
    const pal = ['#0e0d10', '#1a181c', '#28252b', '#3a373e', '#57535a'];
    parede(a, pal, { claro: 2.8, lx: 26, ly: 20, blocos: false });
    a.luz(32, 30, 26, '#d3cec6', 0.35, 5);
    pousa(a, 36, 36, 18, 18);
    const perfil = [[16.4, -15], [14, -12], [12, -6], [10.8, 0.5], [9.2, 5.6], [5.6, 9], [0, 10]];
    const raio = (y) => { for (let i = 1; i < perfil.length; i++) if (y <= perfil[i][1]) { const [p, q] = [perfil[i - 1], perfil[i]]; return mix(p[0], q[0], (y - p[1]) / (q[1] - p[1])); } return 0; };
    // a corda: três voltas na cintura e duas que se cruzam por cima, na frente
    const volta = (y, inc = 0) => (x, Y, z) => { const h = y + x * inc; const r = raio(h) + 1.9; return Math.hypot(Math.hypot(x, z) - r, Y - h) * 0.85 - 1.45; };
    volumes(a, [
      { m: 'ferro', f: uniao(em(giraX(toro(2.9, 1.2), Math.PI / 2), 0, 13, 0), capsula([0, 16, 0], [0, 26, 0], 1.3)) },
      { m: 'sino', f: casca(perfil, 1.2) },
      { m: 'aro', f: em(toro(16.4, 1.6), 0, -15, 0) },
      ...[volta(-3.4), volta(-0.4), volta(-1.8, 0.5), volta(-1.8, -0.5)].map((v) => ({ m: 'corda', q: 0.9, f: v })),
      { m: 'corda', q: 0.9, f: uniao(em(elipse(3.6, 3, 2.6), 0, -1.6, 14.6), capsula([-1, -3, 15.4], [-3.4, -12, 17.6], 1.3), capsula([1.4, -3, 15.4], [4.6, -10, 17], 1.3)) },
    ], mats({ sino: { r: R.cinza, s: 0.35, g: 12, t: (x, y, z) => (ruido(x / 2.6, y / 2.6, z / 2.6) - 0.6) * 0.22 }, aro: { r: R.cinza, s: 0.4, g: 12 }, ferro: { r: R.cinza.slice(0, 6) }, corda: { r: ['#2a1a10', '#5c3c22', '#94683a', '#c89a5c', '#ecc88c'], t: (x, y, z) => (((Math.floor((x + y * 1.6) * 0.62) % 2) + 2) % 2 ? 0.1 : -0.16) } }), { cx: 32, cy: 33, pitch: 0.12, amb: 0.2 });
  },
''')
icon('S16',r'''
  // Quina: a coroa de cinco pontas, uma gema em cada
  S16(a) {
    parede(a, ['#0b0912', '#151022', '#211a34', '#2f2648', '#40345e'], { claro: 3, lx: 28, ly: 20, r: 40 });
    chao(a, 48, R.pedra, 2.8);
    a.luz(32, 25, 28, '#4fd0e2', 0.5, 6);
    pousa(a, 33, 51, 22, 4);
    const Q = 16; // o raio do aro
    const A = [0, 1, 2, 3, 4].map((i) => Math.PI / 2 + (i * Math.PI * 2) / 5); // (uma ponta para quem olha, duas dos lados, duas atrás)
    const ponta = (an) => { const f = (x, y, z) => { const v = clamp((y + 7) / 16); const l = mix(8.6, 1.3, v ** 0.62); return Math.max(Math.abs(x) - l, Math.abs(z) - 1.1, y - 8.6, -y - 7) * 0.72; }; return giraY(em(f, 0, 0, Q), an - Math.PI / 2); };
    const no = (an, y, r) => [Math.cos(an) * r, y, Math.sin(an) * r];
    volumes(a, [
      { m: 'ouro', f: casca([[Q, -11.5], [Q, -5.5]], 1.2) },
      { m: 'aro', f: uniao(em(toro(Q + 0.3, 1.5), 0, -12, 0), em(toro(Q + 0.3, 1), 0, -5.6, 0)) },
      { m: 'ouro', f: uniao(...A.map(ponta)) },
      { m: 'aro', f: uniao(...A.map((an) => em(cone(1.2, 2.4, 1, 0.3), ...no(an, 9.2, Q)))) },
      ...A.map((an) => ({ m: 'gema', f: em(giraY(octa(4.1, 5), 0.3), ...no(an, 13.4, Q)) })),
    ], mats({ ouro: { r: R.ouro, s: 0.45, g: 12, t: manchas(0.12, 3) }, aro: { r: R.ouro.slice(1), s: 0.5, g: 14 }, gema: { r: R.gema, lapida: 1 } }), { cx: 32, cy: 34, pitch: 0.42, amb: 0.26 });
    brilho(a, 30, 28, 2);
  },
''')
icon('S25',r'''
  // Sem Sotaque: IGUAL, metade talhada pela Casa, metade a giz por ele, e o traço não quebra
  S25(a) {
    parede(a, R.pedra, { claro: 2, lx: 24, ly: 18 });
    laje(a, 9, 12, 23, 40, R.morna, { tom: 3.5, lascas: [[9, 51, 4], [10, 12, 3]], seed: 4 });
    laje(a, 32, 12, 23, 40, ['#0c0d12', '#14161d', '#1e2129', '#2a2e38', '#3a404c', '#525a68', '#76808e'], { tom: 2.4, lascas: [[54, 12, 3], [54, 51, 3]], seed: 6 });
    a.luz(20, 32, 20, '#ffb84a', 0.55, 5);
    const g = gizado(4, '#fffdf4', '#e4dfd2', '#b8b4b2');
    glifo(a, gl('igual'), 31.5, 32, { s: 13, w: 5, r: 4, cor: (x, y) => (x < 32 ? (hash(x, y) > 0.3 ? '#ffe89a' : '#ffc850') : g(x, y)), sulco: '#0b0a0e' });
    for (let y = 12; y < 52; y++) if (Math.abs(Math.abs(y - 32) - 13) > 2.4) (a.px(31, y, '#120d0e'), a.px(32, y, '#07060c')); // (o traço atravessa a emenda)
    for (const dy of [-13, 13]) for (let k = -2; k <= 2; k++) (a.px(31, 32 + dy + k, '#ffe89a'), a.px(32, 32 + dy + k, '#fffdf4'));
    a.luz(19, 32, 16, '#ffd36b', 0.35, 4);
    for (const [x, y] of [[36, 24], [40, 25], [46, 26], [38, 50], [44, 50], [48, 49], [42, 28]]) a.px(x, y, '#8d899a');
  },
''')
# S23
sub("(d < 27 ? '#6a4a20' : d < 31 ? '#4a3420' : '#33261e')","(d < 27 ? '#c08430' : d < 32 ? '#94601f' : '#5e3c18')")
sub("a.luz(32, 32, 28, '#ffc850', 0.55, 6);\n    dado(a, 15, 21, 'contente', { ouro: ['#7a5420', '#c89a40', '#f0c860', '#fff0a8'] });","a.luz(32, 32, 30, '#ffc850', 0.75, 6);\n    dado(a, 14, 21, 'contente', { N: 31, corpo: VIVO, ouro: CLARO });")
sub("const j3 = ","// o dado na luz: a pedra um tanto mais clara e o ouro mais aceso (os ícones em que ele é a figura toda)\nconst VIVO = ['#120f1a', '#2a2140', '#3a2f58', '#5a4c80', '#8472ac', '#b8a8dc'];\nconst CLARO = ['#8a6020', '#e0b450', '#ffd870', '#fff4b8'];\nconst j3 = ")
# S26
a0=s.index("    dado(a, 10, 24, 'nao', { N: 27, p: 5 });"); a1=s.index("  },\n",a0)
s=s[:a0]+r'''    a.luz(24, 34, 28, '#a0c0f0', 0.55, 6);
    dado(a, 9, 24, 'nao', { N: 28, p: 5, corpo: VIVO, ouro: CLARO });
    // o balão dele, com a marca PERGUNTA
    const B = [[35, 8], [54, 8], [56, 10], [56, 25], [54, 27], [44, 27], [38, 32], [40, 27], [35, 27], [33, 25], [33, 10]];
    a.poli(B.map(([x, y]) => [x + 1, y + 1.5]), '#07060c');
    a.poli(B, (x, y) => (y > 24 || x > 53 ? '#c8c4d0' : '#f4f1ea'));
    a.tracos([...B, B[0]], TINTA);
    glifo(a, gl('perg'), 44.5, 18, { s: 6, r: 1.45, w: 2, cor: '#2a2140' });
'''+s[a1:]
# S28
icon('S28',r'''
  // Boa Conversa: dois balões, um a giz e um de pontos de luz
  S28(a) {
    a.cada((x, y) => ['#070a16', '#0f172e', '#1a2748', '#283a68', '#38508a'][clamp(Math.floor(3.4 - Math.hypot(x - 32, y - 30) / 12 + (ruido(x / 4, y / 4, 2) - 0.5) * 1.1 + (bayer(x, y) - 0.5) * 0.8), 0, 4)]);
    // o do eco, atrás: um balão de pontos de luz
    const r = rng(8);
    const B = [[28, 8], [54, 8], [56, 10], [56, 32], [54, 34], [51, 34], [53, 41], [43, 34], [28, 34], [26, 32], [26, 10]];
    const den = (x, y) => M.dentroPoli(B, x + 0.01, y + 0.01);
    a.cada((x, y) => { if (!den(x, y)) return null; const b = !den(x - 1, y) || !den(x + 1, y) || !den(x, y - 1) || !den(x, y + 1); const c = !den(x - 2, y) || !den(x + 2, y) || !den(x, y - 2) || !den(x, y + 2); const q = r(); return b ? (q < 0.8 ? '#fffbe8' : '#a9b6d0') : c && (x + y) % 2 ? '#a9b6d0' : (x + y) % 2 && q < 0.2 ? '#4a5c88' : '#111b38'; });
    a.luz(41, 20, 17, '#c4d4f8', 0.35, 4);
    glifo(a, gl('bom'), 41, 21, { s: 6, h: 9, r: 1.45, w: 2, wf: 2, cor: '#fffdf0', moldura: '#c4d0e8' });
    // o dele, na frente: cheio de giz
    const C = [[10, 28], [35, 28], [37, 30], [37, 48], [35, 50], [21, 50], [12, 56], [14, 50], [10, 50], [8, 48], [8, 30]];
    a.poli(C.map(([x, y]) => [x + 1.5, y + 1.5]), '#05070f');
    const g = gizado(5, '#fffdf4', '#ece7da', '#cfcac0');
    a.poli(C, g);
    a.tracos([...C, C[0]], '#07060c');
    glifo(a, gl('amigo'), 23, 39, { s: 6, h: 8, r: 1.45, w: 2, wf: 2, cor: '#1c2440', moldura: '#3c4a78' });
  },
''')
icon('S29',r'''
  // Era Uma Vez: a história a giz na laje, como nos filmes do Contador: alguém, um fogo e uma estrela
  S29(a) {
    parede(a, R.morna, { claro: 1.8, lx: 24, ly: 16 });
    laje(a, 7, 7, 50, 50, ['#15131c', '#211d2b', '#2e2939', '#3b3548', '#4b445a', '#645c74', '#8a8298'], { tom: 2.3, seed: 9, lascas: [[7, 56, 4], [56, 7, 3]] });
    a.luz(42, 34, 27, '#ff9a48', 0.75, 6);
    const c = '#fffbec';
    const g = gizado(9, c, '#f0e8d2', '#d2c8ac');
    for (const [y, d] of [[10, 1], [53, -1]]) for (let x = 10; x < 54; x++) { const t = (x - 10) % 8; a.px(x, y + d * (t < 4 ? t : 8 - t), g); } // a faixa de dente de serra
    // o boneco de ampulheta, cheio de giz, a contar com os braços
    const px = 22;
    a.disco(px, 21, 3.4, g);
    a.poli([[px - 7, 26], [px + 7.5, 26], [px, 34.5]], g);
    a.poli([[px, 31], [px + 6, 39.6], [px - 6, 39.6]], g);
    const t = (l) => a.tracos(l.map(([x, y]) => [px + x, y]), g, 2);
    t([[-6, 26], [-10, 31], [-8, 36]]);
    t([[6, 26], [11, 23], [13, 17]]);
    t([[-3, 39], [-5, 47], [-7, 47]]);
    t([[3, 39], [5, 47], [7, 47]]);
    // o braseiro a giz, com o fogo aceso
    const b = 44;
    chama(a, b, 35, 13, 17, { cores: ['#c4481c', '#ff7a2a', '#ffb02e', '#ffe07a', '#fff8dc', '#ffffff'] });
    a.poli([[b - 8, 35], [b + 8.5, 35], [b + 5, 40], [b - 5, 40]], g);
    a.tracos([[b, 40], [b, 45]], g, 2);
    a.tracos([[b - 5, 47], [b + 5, 47]], g, 2);
    a.linha(11, 49, 52, 49, '#d2c8ac');
    brilho(a, 33, 16, 2, c, c); // a estrela
  },
''')
# acabamentos do mesmo desenho
sub("c.map((k, i) => k * 0.62 + [4, 18, 30][i])","c.map((k, i) => k * [0.3, 0.62, 0.66][i] + [4, 18, 30][i])")
sub("const [x0, x1, y0, y1] = [11, 52, 15, 48];","const [x0, x1, y0, y1] = [9, 54, 15, 48];")
sub("18 + i * 14 - (id","17 + i * 15 - (id")
sub("cilindro(3.4, 21, 0.4)","cilindro(3.4, 23, 0.4)")
sub("s * 22, y, 0)","s * 23, y, 0)")
sub("R.fria[clamp(Math.floor(2.9 - Math.hypot(x - 22, y - 18) / 24","R.fria[clamp(Math.floor(4.5 - Math.hypot(x - 20, y - 20) / 26")
sub("(ruido(x / 2.5, y / 2.5) - 0.5) * 1.2 - (j ? 1 : 0)), 0, 4)]","(ruido(x / 2.5, y / 2.5) - 0.5) * 0.9 - (j ? 1 : 0)), 0, 5)]")
sub("pousa(a, 35, 46, 25, 10);","pousa(a, 37, 48, 27, 12);")

# um script só
m=open('tools/conquistas_motor.mjs').read()
m=m[m.index("export const G = 64;"):]
m=re.sub(r"^export ","",m,flags=re.M)
s=s.replace("import * as M from './conquistas_motor.mjs';\n","")
s=re.sub(r"^const \{ Arte, G,.*\} = M;\n","\n// ═══════════════════════════════════════════════ O MOTOR DO DESENHO ═══════════════════════════════════════════════\n// Há dois jeitos de desenhar, que se misturam:\n//  · as coisas com VOLUME são esculpidas em volumes simples (funções de distância) e vistas por uma câmera sem perspectiva; cada pixel fica com UM\n//    material (o que mais aparece nele) e UM tom da rampa curta desse material, com a sombra e o contorno do jogo;\n//  · o que é TRAÇO (glifo, giz, tinta, chama, o rosto do dado) é posto pixel a pixel por cima.\n"+m.replace('\\','\\\\')+"\n// ═══════════════════════════════════════════════ A FAMÍLIA ═══════════════════════════════════════════════\n",s,count=1,flags=re.M)
s=s.replace("M.dentroPoli","dentroPoli").replace(" O motor do desenho está em tools/conquistas_motor.mjs."," Só o Node, sem navegador e sem\n// dependência: primeiro o motor do desenho, depois a família (rampas, moldura, fundos, o dado), os 39 ícones e a gravação.").replace("import { fileURLToPath } from 'node:url';","import { fileURLToPath } from 'node:url';\nimport { crc32 as crcNode, deflateSync } from 'node:zlib';",1)
open(f,'w').write(s)
