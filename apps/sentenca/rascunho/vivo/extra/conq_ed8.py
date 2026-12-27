import re
f='tools/conquistas_icones.mjs'; s=open(f).read()
def sub(a,b):
    global s
    assert a in s, a[:90]
    s=s.replace(a,b,1)
def icon(id,body):
    global s
    s,n=re.subn(r"  // [^\n]*\n  "+id+r"\(a\) \{\n.*?\n  \},\n",lambda _:body.strip('\n')+'\n',s,count=1,flags=re.S)
    assert n==1,id
sub("// a face de frente, enchendo a moldura:",r'''// a mesma gema, grande (S12): a coroa tem dois andares de facetas e a mesa, três tons
function joiona(dx, dy, r) {
  const an = Math.atan2(dy, dx);
  const k = Math.round(an / (Math.PI / 4));
  const oct = Math.hypot(dx, dy) * Math.cos(an - (k * Math.PI) / 4);
  const luz = (a) => Math.cos(a + Math.PI * 0.75);
  const g = R.gema;
  if (oct <= r * 0.52) { const t = (dx + dy) / r; return t < -0.42 ? g[7] : t < -0.12 ? g[6] : t < 0.02 ? g[5] : t < 0.2 ? g[6] : t < 0.5 ? g[5] : g[4]; }
  if (oct <= r) {
    // (as facetas de dentro são triângulos com a base na mesa; as de fora, os pares entre eles)
    const lado = Math.abs(an - (k * Math.PI) / 4) / (Math.PI / 8); // 0 = o meio da faceta, 1 = a quina
    const u = (oct / r - 0.52) / 0.48;
    const l = u < 1 - lado ? luz((k * Math.PI) / 4) : luz(an + (an > (k * Math.PI) / 4 ? 0.35 : -0.35)) - 0.22;
    return g[l > 0.86 ? 7 : l > 0.55 ? 6 : l > 0.2 ? 5 : l > -0.2 ? 4 : l > -0.75 ? 3 : 2];
  }
  const l = luz((k * Math.PI) / 4);
  if (oct <= r + 2.2) return oct <= r + 1.1 ? (l > 0 ? R.ouro[3] : R.ouro[4]) : l > 0.5 ? R.ouro[6] : l > -0.5 ? R.ouro[4] : R.ouro[2];
  if (oct <= r + 3.2) return l > 0 ? '#05040a' : null;
  return null;
}
// a face de frente, enchendo a moldura:''')
sub("const { seed = 1, lx = 14, ly = 12, veio = 0 } = o;\n  a.cada((x, y) => {\n    const d = Math.min(x - IN0","const { seed = 1, lx = 14, ly = 12, veio = 0, grande = 0 } = o;\n  a.cada((x, y) => {\n    const d = Math.min(x - IN0")
sub("  // a luz que sai de cada gema para a pedra: mais","  if (grande) (a.luz(31.5, 31.5, 31, '#4fd0e2', 0.8, 6), a.luz(36, 36, 22, '#96f0f8', 0.4, 4), a.cada((i, j) => joiona(i - 31.5, j - 31.5, grande)), brilho(a, 26, 25, 3));\n  else {\n  // a luz que sai de cada gema para a pedra: mais")
sub("a.px(x - 2.5, y - 2.5, '#ffffff'));\n","a.px(x - 2.5, y - 2.5, '#ffffff'));\n  }\n")
icon('S12',r'''
  // Um Furo: a face do dado com o ponto do meio, uma gema só, grande e acesa
  S12(a) {
    face(a, ['#070d0c', '#0f1b19', '#182a27', '#243b36', '#34514a', '#54766c', '#86a89c'], [], { seed: 17, lx: 16, ly: 12, grande: 13.5 });
  },
''')
icon('S11',r'''
  // A Casa Inteira: a casa de fora, de noite, com todas as janelas e a porta acesas
  // (o jeito das casas do prólogo: adobe, terraços em degraus, a faixa de dente de serra; NUNCA a forma de um cubo, que contaria a história)
  S11(a) {
    a.cada((x, y) => ['#0b1026', '#111a3a', '#1a2752', '#27396e', '#38508a'][clamp(Math.floor((y - 7) / 9.4 + (bayer(x, y) - 0.5) * 0.9), 0, 4)]);
    for (const [x, y, c] of [[11, 11, 1], [17, 17, 0], [24, 10, 0], [51, 12, 1], [47, 19, 0], [54, 22, 0], [10, 24, 0], [28, 14, 1], [20, 24, 0]]) c ? brilho(a, x, y, 1, '#e8f0ff', '#7f9ae0') : a.px(x, y, '#a8bcec');
    // a serra, e o chão
    a.cada((x, y) => (y > 40 + Math.sin(x / 6) * 1.6 + Math.sin(x / 2.7) * 0.7 ? '#141c3c' : null));
    a.cada((x, y) => (y >= 50 ? ['#07070f', '#0d0e1c', '#15172a', '#20223a'][clamp(Math.floor(3.4 - (y - 50) / 2.4 + (ruido(x / 4, y / 1.5, 3) - 0.5)), 0, 3)] : null));
    // [x, topo, largura, tom]: a torre atrás, as alas, o corpo da frente
    const corpos = [[34, 11, 13, 1], [9, 29, 14, 1], [42, 26, 13, 0], [19, 21, 25, 2]];
    for (const [x, y, w, t] of corpos) {
      for (let j = y; j < 51; j++) for (let i = x; i < x + w; i++) {
        const v = 1.3 + t * 0.5 - (i - x) / w * 1.1 + (ruido(i / 4, j / 3, 5) - 0.5) * 1.1;
        a.px(i, j, ['#0c0b18', '#141226', '#1e1b36', '#2b2648'][clamp(Math.floor(v), 0, 3)]);
      }
      for (let j = y; j < 51; j++) (a.px(x - 1, j, '#07060f'), a.px(x + w, j, '#07060f'));
      // o parapeito do terraço, com a lua em cima, e a faixa
      a.rect(x - 1, y - 2, w + 2, 2, '#2b2648');
      a.rect(x - 1, y - 2, w + 2, 1, '#8fa4dc');
      a.rect(x - 1, y - 3, w + 2, 1, '#07060f');
      for (let i = 0; i < w; i++) a.px(x + i, y + 1 + [0, 1, 2, 1][i % 4], '#4a4478');
    }
    // as janelas e a porta: grandes, todas acesas
    const luz = ['#fff6cc', '#ffdc7c', '#ffb23e', '#e87c24'];
    const vao = (x, y, w, h, arco) => {
      a.rect(x - 1, y - 1, w + 2, h + 2, '#07060f');
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        if (arco && j < 2 && (i < 2 - j || i > w - 3 + j)) { a.px(x + i, y + j, '#141226'); continue; }
        const d = Math.hypot((i - (w - 1) / 2) / w, (j - h * 0.62) / h);
        a.px(x + i, y + j, luz[clamp(Math.floor(d * 5.4), 0, 3)]);
      }
      if (!arco) (a.rect(x + ((w - 1) >> 1) + 0, y, 1, h, '#7a3a14'), a.rect(x, y + ((h - 1) >> 1), w, 1, '#7a3a14'), a.rect(x - 1, y + h, w + 2, 1, '#c87830'));
    };
    const J = [[38, 16, 5, 6], [12, 35, 7, 7], [46, 33, 7, 7], [22, 26, 7, 7], [34, 26, 7, 7]];
    for (const [x, y, w, h] of [...J, [27, 38, 9, 13]]) a.luz(x + w / 2, y + h / 2, w + 4, '#ff9a3c', 0.75, 4);
    for (const [x, y, w, h] of J) vao(x, y, w, h);
    vao(27, 38, 9, 13, true);
    // a luz que sai da porta e desce o caminho
    a.cada((x, y) => { if (y < 51) return null; const l = 4.5 + (y - 51) * 1.7; const u = Math.abs(x - 31); return u > l ? null : ['#7a3a14', '#c06a24', '#ffb23e', '#ffdc7c'][clamp(Math.floor(3.6 - (y - 51) * 0.5 - (u / l) * 1.3 + (bayer(x, y) - 0.5)), 0, 3)]; });
  },
''')
icon('S25',r'''
  // Sem Sotaque: a fala perfeita: um balão de ouro, com DIZER talhado, entre dois ramos de louro
  S25(a) {
    parede(a, ['#0c0a14', '#171226', '#221a38', '#30254c', '#403264'], { claro: 3, lx: 31, ly: 26, r: 38, blocos: false });
    a.luz(31.5, 28, 27, '#f0c860', 0.5, 6);
    // os louros: cada ramo sobe do pé, em arco; as folhas aos pares, a de fora e a de dentro
    const verde = ['#0a1a10', '#1d4a2a', '#3a7a3c', '#6cae4c', '#b4dc78'];
    const folha = (x, y, an, l) => {
      const [c, s] = [Math.cos(an), Math.sin(an)];
      const den = (px, py, m) => { const u = (px - x) * c + (py - y) * s; const v = (py - y) * c - (px - x) * s; return u >= -m && u <= l + m && Math.abs(v) <= 0.25 + m + 1.9 * Math.sin(Math.PI * clamp(u / l) ** 0.8) ? [u, v] : null; };
      a.cada((i, j) => (den(i, j, 0.75) ? verde[0] : null));
      a.cada((i, j) => { const q = den(i, j, 0); if (!q) return null; const alto = q[1] * c - 0 < 0 === c > 0 || Math.abs(c) < 0.3 ? q[1] * (c >= 0 ? 1 : -1) < 0 : false; return Math.abs(q[1]) < 0.4 && q[0] < l * 0.75 ? verde[2] : alto ? verde[4] : verde[3 - (q[0] < l * 0.3 ? 1 : 0)]; });
    };
    for (const m of [-1, 1]) {
      const P = (g) => [31.5 + m * Math.sin(g) * 20.2, 31 + Math.cos(g) * 20.2]; // (g = 0 embaixo, no pé; cresce para cima)
      const pts = [];
      for (let g = 0.08; g < 2.42; g += 0.12) pts.push(P(g));
      a.tracos(pts, verde[1], 2);
      for (let g = 0.36; g < 2.45; g += 0.345) {
        const [x, y] = P(g);
        const t = Math.atan2(-Math.sin(g), m * Math.cos(g)); // (a direção em que o ramo sobe)
        folha(x, y, t + m * 0.62, 7);
        if (g > 0.6) folha(x, y, t - m * 0.7, 6);
      }
      folha(...P(2.45), Math.atan2(-Math.sin(2.45), m * Math.cos(2.45)), 6);
    }
    // o laço que os prende
    a.sprite(27, 48, ['.kk....kk.', 'krrk..krrk', 'krRrkkrRrk', '.krrwwrrk.', '..krRRrk..', '.krrkkrrk.', 'krrk..krrk', '.kk....kk.'], { k: '#16060a', r: '#d4404c', R: '#8c1a2c', w: '#ff9a8c' });
    // o balão
    const B = [[20, 15], [43, 15], [46, 18], [46, 35], [43, 38], [35, 38], [28, 45], [28, 38], [20, 38], [17, 35], [17, 18]];
    const den = (x, y) => dentroPoli(B, x + 0.01, y + 0.01);
    a.cada((x, y) => (!den(x, y) && [[1, 0], [-1, 0], [0, 1], [0, -1], [-1, -1]].some(([i, j]) => den(x + i, y + j)) ? '#140a06' : null));
    a.cada((x, y) => {
      if (!den(x, y)) return null;
      if (!den(x - 1, y) || !den(x, y - 1)) return R.ouro[6];
      if (!den(x + 1, y) || !den(x, y + 1)) return R.ouro[2];
      if (!den(x - 2, y) || !den(x, y - 2)) return R.ouro[5];
      if (!den(x + 2, y) || !den(x, y + 2)) return R.ouro[3];
      const t = x + y - 48;
      return t > -9 && t < -5 ? R.ouro[6] : t > -4 && t < -2 ? R.ouro[5] : t < 8 ? '#e4bc58' : R.ouro[4];
    });
    glifo(a, gl('dizer'), 29, 27, { s: 7, w: 2, r: 1.9, cor: '#4a2408', sulco: '#fff2b0' });
    brilho(a, 43, 17, 2, '#ffffff', '#fff0a8');
  },
''')
open(f,'w').write(s)
# a alternativa do S13, fora da pasta
alt=s
alt,n=re.subn(r"  // [^\n]*\n  S13\(a\) \{\n.*?\n  \},\n",lambda _:"  S13(a) {\n    face(a, ['#0d0a0c', '#1c1722', '#2b2430', '#3d3440', '#544858', '#7c6e80', '#aa9cac'], [[1, -1], [-1, 1]], { seed: 23, lx: 20, ly: 10 });\n  },\n",alt,count=1,flags=re.S); assert n==1
alt=alt.replace("const SAIDA = join(RAIZ, 'loja/conquistas');","const SAIDA = '/tmp/claude-0/s/744101831698/scratchpad/s13alt';")
alt=alt.replace("join(dirname(fileURLToPath(import.meta.url)), '..')","'/home/user/dungeon-depths/apps/sentenca'")
open('/tmp/claude-0/s/744101831698/scratchpad/conq_s13alt.mjs','w').write(alt)
