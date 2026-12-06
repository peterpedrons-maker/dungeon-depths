// A CASA LÊ UM GLIFO ESCRITO A GIZ numa casa lisa (DESIGN.md §139; a Lacuna, s12 do capítulo 2). JavaScript puro, sem dependências: o jogo
// (rooms/c2lacuna.ts) e o verificador (tools/verify_c2_lacuna.mjs) usam ESTE arquivo, e por isso ele não é TypeScript (o Node do verificador
// não lê tipos). Os tipos estão em gizLer.d.ts.
//
// O que se lê: os glifos feitos SÓ DE PONTOS (os números, TODOS, MAIS, MENOS) e os de pontos dentro das duas LATERAIS (as qualidades: GRANDE,
// PEQUENO), que é tudo o que um NOME de pedra pode ser. Um glifo com ligações (os verbos), com moldura de coisa, ou um risco qualquer não é nome:
// a leitura devolve null.
//
// Entrada: os pontinhos de giz no plano da casa, em metros, [u, v] (u para a direita de quem lê, v para cima, o centro da casa em 0, 0), NA
// ORDEM em que o giz os pôs, a meia largura da casa `H` e o léxico (a lista de palavras de lexicon.json). Os pontinhos do giz do motor (chalk.ts)
// ficam a 2 a 4 cm um do outro ao longo de um risco; um toque sem arrastar é um pontinho só (um quadrado de 4,2 cm).
//
// Como: (1) os pontinhos se juntam em PEÇAS (seguidos no mesmo risco, ou encostados); (2) cada peça é um PONTO (pequena), uma BARRA (alta e fina, de
// pé) ou um RISCO (o resto); (3) qualquer risco: não é nome; barras: nenhuma, ou exatamente duas, uma de cada lado (as laterais); (4) cada ponto
// vai para uma casa da grade 3×3 (pelo desenho dos próprios pontos, do tamanho que a mão escreveu; se não der palavra, pela casa inteira); (5) o
// conjunto (pontos + laterais) é procurado no léxico. DOIS e TRÊS espelhados (a outra diagonal, como num dado de verdade) valem o mesmo.
export const GIZ = {
  LIGA: 0.03, // (m) dois pontinhos quaisquer mais perto do que isto são da mesma peça (um rabisco por cima do outro)
  SEGUE: 0.045, // (m) dois pontinhos SEGUIDOS (na ordem em que o giz os pôs) mais perto do que isto são do mesmo risco: o motor põe um a cada
  // 2 a 4 cm ao longo do risco (chalk.ts, STEP), conforme a pressa da mão
  PONTO: 0.1, // (m) uma peça cuja caixa tem no máximo isto de diagonal é um PONTO (um toque, um rabisco pequeno, uma bolinha)
  BARRA_MIN: 0.2, // (m) a altura mínima de uma lateral
  BARRA_FINA: 0.4, // uma lateral é fina: a largura dela é no máximo esta fração da altura
  NUCLEO: 0.03, // (m) o miolo de uma lateral: os pontinhos a no máximo isto da linha dela (o resto da peça são pontos que encostaram nela)
};

const PONTOS_SO = (g) => g && (!g.l || g.l.length === 0) && (!g.ring || g.ring.length === 0) && !g.s;

// o índice: "pontos|moldura" -> id
let INDEX = null;
let INDEX_OF = null;
function indice(lex) {
  if (INDEX && INDEX_OF === lex) return INDEX;
  const m = new Map();
  for (const w of lex) {
    const g = w.g;
    if (!PONTOS_SO(g)) continue;
    const F = g.F || '';
    if (F !== '' && F !== 'V') continue;
    const k = `${[...g.p].sort((a, b) => a - b).join(',')}|${F}`;
    if (!m.has(k)) m.set(k, w.id);
  }
  INDEX = m;
  INDEX_OF = lex;
  return m;
}

// as peças: componentes ligados (pontinhos a menos de LIGA)
function pecas(pts) {
  const n = pts.length;
  const pai = Array.from({ length: n }, (_, i) => i);
  const acha = (i) => (pai[i] === i ? i : (pai[i] = acha(pai[i])));
  const S2 = GIZ.SEGUE * GIZ.SEGUE;
  for (let i = 1; i < n; i++) {
    const du = pts[i][0] - pts[i - 1][0];
    const dv = pts[i][1] - pts[i - 1][1];
    if (du * du + dv * dv <= S2) pai[acha(i)] = acha(i - 1);
  }
  const L2 = GIZ.LIGA * GIZ.LIGA;
  // (grade de 5 cm para não comparar todos com todos)
  const cel = new Map();
  const key = (a, b) => `${a},${b}`;
  pts.forEach(([u, v], i) => {
    const a = Math.floor(u / GIZ.LIGA);
    const b = Math.floor(v / GIZ.LIGA);
    for (let da = -1; da <= 1; da++)
      for (let db = -1; db <= 1; db++) {
        const lst = cel.get(key(a + da, b + db));
        if (!lst) continue;
        for (const j of lst) {
          const du = pts[j][0] - u;
          const dv = pts[j][1] - v;
          if (du * du + dv * dv <= L2) pai[acha(i)] = acha(j);
        }
      }
    const k = key(a, b);
    if (!cel.has(k)) cel.set(k, []);
    cel.get(k).push(i);
  });
  const grupos = new Map();
  pts.forEach((p, i) => {
    const r = acha(i);
    if (!grupos.has(r)) grupos.set(r, []);
    grupos.get(r).push(p);
  });
  const caixa = (ps) => {
    let u0 = Infinity;
    let u1 = -Infinity;
    let v0 = Infinity;
    let v1 = -Infinity;
    for (const [u, v] of ps) {
      u0 = Math.min(u0, u);
      u1 = Math.max(u1, u);
      v0 = Math.min(v0, v);
      v1 = Math.max(v1, v);
    }
    return { u: (u0 + u1) / 2, v: (v0 + v1) / 2, w: u1 - u0, h: v1 - v0, n: ps.length };
  };
  const out = [];
  for (const ps of grupos.values()) {
    const c = caixa(ps);
    if (Math.hypot(c.w, c.h) <= GIZ.PONTO) {
      out.push({ kind: 'ponto', ...c });
      continue;
    }
    // uma LATERAL, talvez com um ponto encostado nela (quem escreve GRANDE põe os cantos perto das laterais): o miolo é a reta de pé (u = a +
    // b·v, um pouco torta, como a mão faz) que passa pelos pontinhos, ajustada duas vezes só com os que ficam perto dela; o que sobra tem de ser
    // pontos soltos
    const us = ps.map((p) => p[0]).sort((a, b) => a - b);
    let a = us[Math.floor(us.length / 2)];
    let b = 0;
    let nucleo = ps.filter((p) => Math.abs(p[0] - a) <= GIZ.NUCLEO * 1.5);
    for (let it = 0; it < 2 && nucleo.length >= 3; it++) {
      const n = nucleo.length;
      const mv = nucleo.reduce((s, p) => s + p[1], 0) / n;
      const mu = nucleo.reduce((s, p) => s + p[0], 0) / n;
      const svv = nucleo.reduce((s, p) => s + (p[1] - mv) ** 2, 0);
      b = svv > 1e-6 ? Math.max(-0.3, Math.min(0.3, nucleo.reduce((s, p) => s + (p[1] - mv) * (p[0] - mu), 0) / svv)) : 0;
      a = mu - b * mv;
      nucleo = ps.filter((p) => Math.abs(p[0] - (a + b * p[1])) <= GIZ.NUCLEO);
    }
    const resto = ps.filter((p) => Math.abs(p[0] - (a + b * p[1])) > GIZ.NUCLEO);
    const cn = caixa(nucleo);
    if (nucleo.length >= 3 && cn.h >= GIZ.BARRA_MIN && cn.w <= GIZ.BARRA_FINA * cn.h) {
      const extras = resto.length ? pecas(resto) : [];
      if (extras.every((e) => e.kind === 'ponto')) {
        out.push({ kind: 'barra', ...cn }, ...extras);
        continue;
      }
    }
    out.push({ kind: 'risco', ...c });
  }
  return out;
}

// os pontos na grade 3×3: pela referência (centro cu, cv e meia largura R; a casa do meio é o terço do meio). null se dois caem na mesma casa
function naGrade(pontos, cu, cv, R) {
  const t = R / 3;
  const set = new Set();
  for (const p of pontos) {
    const col = p.u - cu < -t ? 0 : p.u - cu > t ? 2 : 1;
    const row = p.v - cv > t ? 0 : p.v - cv < -t ? 2 : 1;
    const c = row * 3 + col;
    if (set.has(c)) return null;
    set.add(c);
  }
  return [...set].sort((a, b) => a - b);
}
// pelo desenho dos próprios pontos (a caixa deles; um eixo quase achatado fica todo na fileira, ou na coluna, do meio)
function peloDesenho(pontos) {
  if (pontos.length === 1) return [4]; // (um ponto só, onde for: o único glifo de um ponto é o do meio)
  let u0 = Infinity;
  let u1 = -Infinity;
  let v0 = Infinity;
  let v1 = -Infinity;
  for (const p of pontos) {
    u0 = Math.min(u0, p.u);
    u1 = Math.max(u1, p.u);
    v0 = Math.min(v0, p.v);
    v1 = Math.max(v1, p.v);
  }
  const s = Math.max(u1 - u0, v1 - v0) / 2;
  if (s < 0.03) return null;
  const cu = (u0 + u1) / 2;
  const cv = (v0 + v1) / 2;
  const set = new Set();
  for (const p of pontos) {
    const col = u1 - u0 < s * 0.25 ? 1 : p.u - cu < -s / 2 ? 0 : p.u - cu > s / 2 ? 2 : 1;
    const row = v1 - v0 < s * 0.25 ? 1 : p.v - cv > s / 2 ? 0 : p.v - cv < -s / 2 ? 2 : 1;
    const c = row * 3 + col;
    if (set.has(c)) return null;
    set.add(c);
  }
  return [...set].sort((a, b) => a - b);
}
const espelho = (cells) => cells.map((c) => Math.floor(c / 3) * 3 + (2 - (c % 3))).sort((a, b) => a - b);

// LÊ: devolve { id, pecas, motivo } (id = a palavra lida, ou null)
export function lerGlifo(pts, H, lex) {
  const idx = indice(lex);
  const dentro = pts.filter(([u, v]) => Math.abs(u) <= H + 0.03 && Math.abs(v) <= H + 0.03);
  if (!dentro.length) return { id: null, pecas: [], motivo: 'vazia' };
  const ps = pecas(dentro);
  if (ps.some((p) => p.kind === 'risco')) return { id: null, pecas: ps, motivo: 'risco' };
  // (uma lateral feita em dois riscos, com o giz levantado no meio: os pedaços de pé na mesma linha são a mesma lateral)
  const barras = [];
  for (const b of ps.filter((p) => p.kind === 'barra').sort((x, y) => x.u - y.u)) {
    const a = barras[barras.length - 1];
    if (a && Math.abs(a.u - b.u) < 0.05) {
      const v0 = Math.min(a.v - a.h / 2, b.v - b.h / 2);
      const v1 = Math.max(a.v + a.h / 2, b.v + b.h / 2);
      a.v = (v0 + v1) / 2;
      a.h = v1 - v0;
      a.n += b.n;
    } else barras.push({ ...b });
  }
  const pontos = ps.filter((p) => p.kind === 'ponto');
  if (!pontos.length) return { id: null, pecas: ps, motivo: 'sem pontos' };
  let F = '';
  let cu = 0;
  let cv = 0;
  let R = H;
  if (barras.length) {
    if (barras.length !== 2) return { id: null, pecas: ps, motivo: 'barras' };
    const [a, b] = barras[0].u < barras[1].u ? barras : [barras[1], barras[0]];
    // as laterais: uma de cada lado de TODOS os pontos
    // (por DENTRO delas, com folga: os pontos de um verbo como ABRIR ficam NAS linhas dele, que parecem laterais)
    const m = 0.11 * (b.u - a.u); // (um quinto da meia largura: no GRANDE os cantos ficam a dois quintos dela)
    if (!pontos.every((p) => p.u > a.u + m && p.u < b.u - m)) return { id: null, pecas: ps, motivo: 'barras fora' };
    F = 'V';
    cu = (a.u + b.u) / 2;
    cv = (Math.min(a.v - a.h / 2, b.v - b.h / 2) + Math.max(a.v + a.h / 2, b.v + b.h / 2)) / 2;
    R = (b.u - a.u) / 2;
  }
  const procura = (cells) => {
    if (!cells) return null;
    const k = (c) => `${c.join(',')}|${F}`;
    if (idx.has(k(cells))) return idx.get(k(cells));
    // (DOIS e TRÊS na outra diagonal: o mesmo número, como nas faces de um dado de verdade; só os números, e só se o desenho não for outra palavra)
    const m = idx.get(k(espelho(cells)));
    return m === 'n2' || m === 'n3' ? m : null;
  };
  // (primeiro pelo desenho dos pontos: é o que a mão quis, do tamanho que ela escreveu; a grade da casa só se o desenho não for palavra)
  // (com as laterais, a grade é a delas: são elas que dão o tamanho do glifo)
  const b = F ? null : procura(peloDesenho(pontos));
  if (b) return { id: b, pecas: ps, motivo: 'desenho' };
  const a = procura(naGrade(pontos, cu, cv, R));
  if (a) return { id: a, pecas: ps, motivo: 'grade' };
  return { id: null, pecas: ps, motivo: 'nenhuma palavra' };
}
