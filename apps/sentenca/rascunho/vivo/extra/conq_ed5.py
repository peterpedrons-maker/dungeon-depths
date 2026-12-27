import re
f='tools/conquistas_icones.mjs'; s=open(f).read()
def icon(id,body):
    global s
    p=re.compile(r"  // [^\n]*\n  "+id+r"\(a\) \{\n.*?\n  \},\n",re.S)
    assert p.search(s),id
    s=p.sub(lambda _:body.strip('\n')+'\n',s,1)
lib=r'''
// ── A FACE DO DADO COM AS GEMAS (S14 a S17, pedido do Pedro): a gema lapidada em cima, vista de frente, encaixada na pedra ──
// (dx, dy) = a distância ao meio da gema, r = o raio dela; devolve a cor, ou nada fora do encaixe: a mesa partida em duas pelo reflexo, a coroa de
// oito facetas (cada uma com o seu tom), o aro de latão e, em volta, o rebaixo na pedra (escuro do lado da luz, claro do outro)
function joia(dx, dy, r) {
  const an = Math.atan2(dy, dx);
  const k = Math.round(an / (Math.PI / 4)); // a faceta
  const oct = Math.hypot(dx, dy) * Math.cos(an - (k * Math.PI) / 4); // (o contorno de oito lados)
  const luz = Math.cos((k * Math.PI) / 4 + Math.PI * 0.75); // 1 = virada para a luz, no alto à esquerda
  const g = R.gema;
  if (oct <= r * 0.5) {
    const t = dx + dy;
    if (t < -r * 0.28) return g[6];
    if (t < r * 0.06) return g[5];
    return t > r * 0.42 ? g[5] : g[4];
  }
  if (oct <= r) return g[luz > 0.9 ? 7 : luz > 0.5 ? 5 : luz > -0.2 ? (k % 2 ? 4 : 3) : luz > -0.8 ? 2 : 3];
  if (oct <= r + 1.05) return luz > 0.5 ? R.ouro[5] : luz > -0.5 ? R.ouro[3] : R.ouro[2];
  if (oct <= r + 2.05) return luz > 0 ? '#05040a' : null;
  return null;
}
// a face de frente, enchendo a moldura: a pedra escura chanfrada, as cantoneiras de latão com o cravo, e os pontos [coluna, linha] de -1 a 1
function face(a, rampa, pontos, o = {}) {
  const { seed = 1, lx = 14, ly = 12, veio = 0 } = o;
  a.cada((x, y) => {
    const d = Math.min(x - IN0, y - IN0, IN1 - x, IN1 - y);
    const claro = Math.min(x - IN0, y - IN0) <= Math.min(IN1 - x, IN1 - y);
    let v = 3.3 - Math.hypot(x - lx, y - ly) / 27 + (ruido(x / 5, y / 5, seed) - 0.5) * 1.3 + (ruido(x / 1.6, y / 1.6, seed + 3) - 0.5) * 0.5;
    if (veio && Math.abs(ruido(x / 9, y / 13, seed + 8) - 0.5) < veio) v += 0.8;
    if (d < 2) v = (claro ? 5.4 : 0.9) - d * 0.7;
    else if (d === 2) v += claro ? -1.3 : 0.9;
    return rampa[clamp(Math.floor(v), 0, rampa.length - 1)];
  });
  const P = pontos.map(([i, j]) => [31.5 + i * 12, 31.5 + j * 12]);
  // a luz que sai de cada gema para a pedra: mais forte do lado oposto ao da luz, por onde ela atravessa
  for (const [x, y] of P) (a.luz(x + 1.5, y + 1.5, 13, '#4fd0e2', 0.75, 5), a.luz(x + 5, y + 5, 7, '#96f0f8', 0.5, 3));
  for (const [x, y] of P) a.cada((i, j) => joia(i - x, j - y, 6));
  for (const [x, y] of P) (a.px(x - 1.5, y - 2.5, '#ffffff'), a.px(x - 2.5, y - 1.5, '#ffffff'), a.px(x - 2.5, y - 2.5, '#ffffff'));
  // as cantoneiras
  const L = ['mhhhhhhhhk', 'hllllllllk', 'hlmmmmmmdk', 'hlmdkkkkk.', 'hlmkhk....', 'hlmkkk....', 'hlmk......', 'hlmk......', 'hldk......', 'kkkk......'];
  const pal = { h: R.ouro[5], l: R.ouro[4], m: R.ouro[3], d: R.ouro[2], k: '#0a0810' };
  const esc = { h: R.ouro[3], l: R.ouro[3], m: R.ouro[2], d: R.ouro[1], k: '#0a0810' };
  for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) L.forEach((l, j) => [...l].forEach((ch, i) => { if (ch === '.' || (i > 3 && j > 2)) return; a.px(sx > 0 ? IN0 + i : IN1 - i, sy > 0 ? IN0 + j : IN1 - j, (sx + sy > 0 || (sx > 0 && i < 4) || (sy > 0 && j < 3) ? pal : esc)[ch]); }));
}

// ═══════════════════════════════════════════════ OS TRINTA E NOVE'''
assert s.count("\n// ═══════════════════════════════════════════════ OS TRINTA E NOVE")==1
s=s.replace("\n// ═══════════════════════════════════════════════ OS TRINTA E NOVE",lib,1)
icon('S14',r'''
  // Trinca: a face do dado, três gemas na diagonal
  S14(a) {
    face(a, ['#0b0912', '#171322', '#241e36', '#332b4a', '#463b62', '#6a5c8c', '#9486b8'], [[-1, -1], [0, 0], [1, 1]], { seed: 2 });
  },
''')
icon('S15',r'''
  // Quadra: quatro gemas nos cantos, numa pedra mais fria, a luz a cair de cima
  S15(a) {
    face(a, ['#080b12', '#111a28', '#1b2839', '#28394e', '#3a4e66', '#5b738e', '#8aa2ba'], [[-1, -1], [1, -1], [-1, 1], [1, 1]], { seed: 6, lx: 31, ly: 8, veio: 0.02 });
  },
''')
icon('S16',r'''
  // Quina: cinco gemas em quincunce, numa pedra mais quente
  S16(a) {
    face(a, ['#100a0e', '#1f1519', '#302227', '#443138', '#5c444a', '#86686a', '#b4948e'], [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], { seed: 11, lx: 10, ly: 22 });
  },
''')
icon('S17',r'''
  // Dado Cheio: o mesmo dado em três quartos, com os pontos todos acesos
  S17(a) {
    parede(a, ['#07060d', '#0e0b18', '#171226', '#221b36', '#302748'], { claro: 2.2, lx: 32, ly: 28, blocos: false });
    a.luz(32, 32, 30, '#25a0b8', 0.75, 7);
    // o cubo visto de cima a 30 graus: a aresta do tampo anda (21, 10,5) na tela; a de pé, 21 x raiz de 2 x cos 30 = 25,7
    const [ex, ey, ez] = [21, 10.5, 25.7];
    const [cx, cy] = [31.5, 8.7 + ey]; // o meio do tampo
    pousa(a, cx, cy + ey + ez - 7, 27, 9);
    const e = ex * Math.SQRT2; // o lado do cubo, em pixels
    // [face, u, v] de cada ponto da tela, com u e v de -1 a 1
    const onde = (x, y) => {
      const [dx, dy] = [(x - cx) / ex, (y - cy) / ey];
      const [u, v] = [dx + dy, dy - dx];
      if (Math.abs(u) <= 1 && Math.abs(v) <= 1) return [0, u, v];
      if (Math.abs(dx) > 1) return null;
      const h = (y - cy - ey * (1 - Math.abs(dx))) / ez;
      return h >= 0 && h <= 1 ? [dx < 0 ? 1 : 2, dx < 0 ? 2 * dx + 1 : 2 * dx - 1, 2 * h - 1] : null;
    };
    const q = 0.52;
    const PONTOS = [[[-q, -q], [q, -q], [0, 0], [-q, q], [q, q]], [[-q, -q], [q, -q], [-q, q], [q, q]], [[0, 0]]];
    const pedra = [['#5b4d80', '#66578e'], ['#2f2748', '#372e54'], ['#191427', '#1f1930']];
    const rg = 4.1 / (e / 2); // (o raio da gema, igual em todas: 4,1 pixels do lado verdadeiro)
    const N = 5;
    const acesos = [];
    a.cada((x, y) => {
      const conta = new Map();
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
        const p = onde(x + (i + 0.5) / N - 0.5, y + (j + 0.5) / N - 0.5);
        let c = '';
        if (p) {
          const [f, u, v] = p;
          for (const [pu, pv] of PONTOS[f]) c ||= joia(((u - pu) / rg) * 6, ((v - pv) / rg) * 6, 6) ?? '';
          if (!c) {
            const [m, n] = [1 - Math.abs(u), 1 - Math.abs(v)];
            const canto = Math.max(m, n) < 0.3 && Math.min(m, n) < 0.16;
            c = canto ? [R.ouro[5], R.ouro[3], R.ouro[2]][f] : Math.min(m, n) < 0.055 ? ['#9c8cc8', '#54477c', '#2c2442'][f] : pedra[f][ruido(u * 3 + f * 9, v * 3, 4) > 0.55 ? 1 : 0];
          }
        }
        conta.set(c, (conta.get(c) ?? 0) + 1);
      }
      const [c, n] = [...conta].sort((p, r) => r[1] - p[1])[0];
      return c && n ? c : null;
    });
    // as arestas da frente, nítidas, e o contorno
    for (let k = 0; k <= 20; k++) for (const s of [-1, 1]) a.px(cx + s * (k + 0.5), cy + ey - (k >> 1) - (s > 0 ? 0 : 0), k < 3 || k > 17 ? R.ouro[6] : '#c4b4ec');
    for (let k = 1; k < 26; k++) a.px(cx - 0.5, cy + ey + k, k < 4 || k > 22 ? R.ouro[5] : '#8a7ab4');
    const den = (x, y) => onde(x, y) !== null;
    a.cada((x, y) => (!den(x, y) && (den(x + 1, y) || den(x - 1, y) || den(x, y + 1) || den(x, y - 1)) ? TINTA : null));
    // a luz que sai de cada gema
    const tela = (f, u, v) => (f === 0 ? [cx + ((u - v) / 2) * ex, cy + ((u + v) / 2) * ey] : [cx + ((u + (f === 1 ? -1 : 1)) / 2) * ex, cy + ey * (1 - Math.abs((u + (f === 1 ? -1 : 1)) / 2)) + ((v + 1) / 2) * ez]);
    PONTOS.forEach((P, f) => P.forEach(([u, v]) => acesos.push(tela(f, u, v))));
    for (const [x, y] of acesos) a.luz(x, y, 7, '#4fd0e2', 0.5, 4);
  },
''')
open(f,'w').write(s)
