// A CASA DE PONTOS (DESIGN.md §201; a s7 «Arrepio» do capítulo 3): uma laje lisa com as nove covinhas da grade 3×3 talhadas e o quadrado da
// moldura riscado de leve. Nela o jogador escreve um glifo INTEIRO a giz (os pontos, as LINHAS que ligam os pontos e a moldura), e não só os
// pontos, como na casa lisa da Lacuna (gizLer.js). JavaScript puro, sem dependências: a sala (rooms/c3arrepio.ts) e o verificador
// (tools/verify_c3_arrepio.mjs) usam ESTE arquivo. Os tipos estão em gizPontos.d.ts.
//
// Entrada: os pontinhos de giz no plano da casa, em metros, [u, v] (u para a direita de quem lê, v para cima, o meio da casa em 0, 0), o passo da
// grade `S` (do meio a uma covinha do lado) e a meia largura da moldura `F`. A covinha i (0..8, da esquerda para a direita e de cima para baixo)
// fica em ((i % 3 - 1)·S, (1 - ⌊i / 3⌋)·S), como no desenho dos glifos (book/font.ts).
//
// Como:
//  1. AS LINHAS: cada par de covinhas sem outra covinha no meio (28 pares) é uma linha se o giz cobre o trecho do meio dele (sem as pontas);
//     linhas que seguem retas por uma covinha viram uma só (0-1 e 1-2 = 0-2), como no léxico ([0, 2] passa pela 1);
//  2. OS PONTOS: as pontas das linhas e as covinhas com giz que não é de linha nenhuma (um toque, um rabisco pequeno);
//  3. A MOLDURA: cada lado do quadrado com giz ao longo dele; o conjunto dos lados dá a família (fechada, ⊔, ⊓, ⊏, ⊐, as duas laterais);
//  4. A PALAVRA: a do léxico com os mesmos pontos, as mesmas linhas (do mesmo jeito juntadas) e a mesma moldura. Os anéis e o tamanho dos pontos
//     não contam (nenhuma palavra que a sala pede tem anel).
export const PONTOS = {
  COBRE: 0.018, // (m) uma amostra do trecho está coberta se há giz a menos disto
  LINHA: 0.7, // a fração do trecho que tem de estar coberta para ser linha
  PONTA: 0.03, // (m) o trecho testado deixa de fora isto em cada ponta (onde as linhas se encontram e o ponto fica)
  PERTO: 0.055, // (m) giz a menos disto de uma covinha é dela
  FORA: 0.013, // (m) e, para ser PONTO (e não só a linha passando), tem de ficar a mais disto das linhas
  LADO: 0.55, // a fração de um lado da moldura que tem de estar coberta
};

const cel = (i, S) => [((i % 3) - 1) * S, (1 - Math.floor(i / 3)) * S];
// os 28 pares sem covinha no meio, e os 8 que passam por uma (o do meio)
const MEIO = {};
for (let a = 0; a < 9; a++)
  for (let b = a + 1; b < 9; b++) {
    const ra = Math.floor(a / 3);
    const ca = a % 3;
    const rb = Math.floor(b / 3);
    const cb = b % 3;
    if ((ra + rb) % 2 === 0 && (ca + cb) % 2 === 0) MEIO[`${a},${b}`] = ((ra + rb) / 2) * 3 + (ca + cb) / 2;
  }
export const PARES = [];
for (let a = 0; a < 9; a++) for (let b = a + 1; b < 9; b++) if (MEIO[`${a},${b}`] === undefined) PARES.push([a, b]);

// uma lista de linhas (pares) do jeito do léxico → as linhas primitivas (sem covinha no meio)
function primitivas(ls) {
  const out = new Set();
  const add = (a, b) => {
    const [x, y] = a < b ? [a, b] : [b, a];
    const m = MEIO[`${x},${y}`];
    if (m === undefined) out.add(`${x},${y}`);
    else {
      add(x, m);
      add(m, y);
    }
  };
  for (const [a, b] of ls) add(a, b);
  return out;
}
// as primitivas → as linhas juntadas (as que seguem retas por uma covinha viram uma só): a forma canônica, para comparar
function juntar(prims) {
  const set = new Set(prims);
  const out = [];
  const usado = new Set();
  const dir = (a, b) => [(b % 3) - (a % 3), Math.floor(b / 3) - Math.floor(a / 3)];
  for (const k of set) {
    if (usado.has(k)) continue;
    let [a, b] = k.split(',').map(Number);
    const [dx, dy] = dir(a, b);
    usado.add(k);
    // estende para os dois lados enquanto houver a primitiva colinear seguinte
    for (;;) {
      const nx = (b % 3) + dx;
      const ny = Math.floor(b / 3) + dy;
      if (nx < 0 || nx > 2 || ny < 0 || ny > 2 || Math.abs(dx) > 1 || Math.abs(dy) > 1) break;
      const c = ny * 3 + nx;
      const kk = b < c ? `${b},${c}` : `${c},${b}`;
      if (!set.has(kk)) break;
      usado.add(kk);
      b = c;
    }
    for (;;) {
      const nx = (a % 3) - dx;
      const ny = Math.floor(a / 3) - dy;
      if (nx < 0 || nx > 2 || ny < 0 || ny > 2 || Math.abs(dx) > 1 || Math.abs(dy) > 1) break;
      const c = ny * 3 + nx;
      const kk = a < c ? `${a},${c}` : `${c},${a}`;
      if (!set.has(kk)) break;
      usado.add(kk);
      a = c;
    }
    out.push(a < b ? `${a},${b}` : `${b},${a}`);
  }
  return out.sort();
}
const FR = { 'B,L,R,T': 'full', 'B,L,R': 'U', 'L,R,T': 'N', 'B,L,T': 'R', 'B,R,T': 'L', 'L,R': 'V', '': '' };
// a assinatura de um glifo do léxico (moldura | pontos | linhas juntadas); null se ele tem o que a casa não lê (anel, símbolo pequeno).
// `tudo` (cap. 5, s10: ali se escreve qualquer coisa): o símbolo pequeno também se lê, sozinho na casa, e o anel conta como ponto
export function assinatura(g, tudo = false) {
  if (!g || (!tudo && ((g.ring && g.ring.length) || g.s))) return null;
  const p = [...new Set([...g.p, ...(tudo ? g.ring || [] : []), ...(g.l || []).flat()])].sort((a, b) => a - b);
  return `${g.F || ''}|${p.join(',')}|${juntar(primitivas(g.l || [])).join(' ')}`;
}

const distSeg = (px, py, ax, ay, bx, by) => {
  const dx = bx - ax;
  const dy = by - ay;
  const L2 = dx * dx + dy * dy || 1e-9;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / L2));
  return Math.hypot(px - ax - t * dx, py - ay - t * dy);
};

// LÊ a casa: { linhas, pontos, moldura, id } (id = a palavra do léxico com essa forma, ou null). `lex`: a lista de palavras (lexicon.json).
// `tudo`: ver `assinatura`; com ele, duas palavras podem ter a mesma forma (ECO e VOCÊ): vale a que não tem anel nem é pequena
export function lerPontos(pts, S, F, lex, tudo = false) {
  // (uma grade de 2,5 cm para achar o giz perto de um ponto sem olhar todos)
  const G = PONTOS.COBRE;
  const grade = new Map();
  for (const [u, v] of pts) {
    const k = `${Math.floor(u / G)},${Math.floor(v / G)}`;
    if (!grade.has(k)) grade.set(k, []);
    grade.get(k).push([u, v]);
  }
  const perto = (u, v, r) => {
    const a = Math.floor(u / G);
    const b = Math.floor(v / G);
    const n = Math.ceil(r / G);
    for (let i = -n; i <= n; i++)
      for (let j = -n; j <= n; j++) {
        const l = grade.get(`${a + i},${b + j}`);
        if (l) for (const [x, y] of l) if (Math.hypot(x - u, y - v) <= r) return true;
      }
    return false;
  };
  const cobre = (ax, ay, bx, by, corte) => {
    const L = Math.hypot(bx - ax, by - ay);
    const n = Math.max(2, Math.round((L - 2 * corte) / 0.01));
    let ok = 0;
    for (let i = 0; i <= n; i++) {
      const t = (corte + ((L - 2 * corte) * i) / n) / L;
      if (perto(ax + (bx - ax) * t, ay + (by - ay) * t, PONTOS.COBRE)) ok++;
    }
    return ok / (n + 1);
  };
  // 1. as linhas
  const prims = [];
  for (const [a, b] of PARES) {
    const [ax, ay] = cel(a, S);
    const [bx, by] = cel(b, S);
    if (cobre(ax, ay, bx, by, PONTOS.PONTA) >= PONTOS.LINHA) prims.push(`${a},${b}`);
  }
  // (uma diagonal comprida passa rente às covinhas do meio dos lados? Não: o par 0-8 passa pela 4, que é covinha; os pares de cavalo (1-6) passam a
  // meio passo das covinhas 3 e 4. Uma primitiva só é linha se a reta dela está coberta: duas primitivas que se cruzam não se confundem)
  const linhas = juntar(prims);
  // 2. os pontos: as pontas das linhas e as covinhas com giz que não é de linha nenhuma
  const pontos = new Set();
  for (const k of linhas) for (const x of k.split(',').map(Number)) pontos.add(x);
  const segs = prims.map((k) => k.split(',').map(Number).map((i) => cel(i, S)));
  for (let i = 0; i < 9; i++) {
    if (pontos.has(i)) continue;
    const [cx, cy] = cel(i, S);
    const solto = pts.some(([u, v]) => Math.hypot(u - cx, v - cy) <= PONTOS.PERTO && segs.every(([[ax, ay], [bx, by]]) => distSeg(u, v, ax, ay, bx, by) > PONTOS.FORA));
    if (solto) pontos.add(i);
  }
  // 3. a moldura
  const lados = [];
  const ladoOk = (ax, ay, bx, by) => cobre(ax, ay, bx, by, 0.03) >= PONTOS.LADO;
  if (ladoOk(-F, -F, -F, F)) lados.push('L');
  if (ladoOk(F, -F, F, F)) lados.push('R');
  if (ladoOk(-F, F, F, F)) lados.push('T');
  if (ladoOk(-F, -F, F, -F)) lados.push('B');
  const moldura = FR[lados.sort().join(',')] ?? '?';
  // 4. a palavra
  const sig = `${moldura}|${[...pontos].sort((a, b) => a - b).join(',')}|${linhas.join(' ')}`;
  let id = null;
  if (pontos.size && moldura !== '?') for (const w of lex) if (w.g && assinatura(w.g) === sig) {
    id = w.id;
    break;
  }
  if (tudo && !id && pontos.size && moldura !== '?') id = lex.find((w) => w.g && assinatura(w.g, true) === sig)?.id ?? null;
  return { linhas, pontos: [...pontos].sort((a, b) => a - b), moldura, id, sig };
}

// O DESENHO DE UM GLIFO A GIZ (para o verificador e os testes do jogo): os traços de uma palavra do léxico numa casa (passo S, moldura F), como a
// mão faz: cada linha de ponta a ponta, cada ponto um rabisco pequeno, a moldura num traço só. `tremor` (m) mexe cada ponto ao acaso; `rnd` = o
// sorteio. Devolve os pontinhos [u, v] na ordem (um a cada ~2 cm, como o giz do motor).
export function desenhar(g, S, F, tremor = 0, rnd = Math.random) {
  const out = [];
  const j = () => (rnd() - 0.5) * 2 * tremor;
  const traco = (pts) => {
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1];
      const [bx, by] = pts[i];
      const n = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / 0.02));
      for (let k = i === 1 ? 0 : 1; k <= n; k++) out.push([ax + ((bx - ax) * k) / n + j(), ay + ((by - ay) * k) / n + j()]);
    }
  };
  const fr = { full: [[-F, F], [F, F], [F, -F], [-F, -F], [-F, F]], U: [[-F, F], [-F, -F], [F, -F], [F, F]], N: [[-F, -F], [-F, F], [F, F], [F, -F]], R: [[F, F], [-F, F], [-F, -F], [F, -F]], L: [[-F, F], [F, F], [F, -F], [-F, -F]] };
  if (g.F === 'V') {
    traco([[-F, F], [-F, -F]]);
    traco([[F, F], [F, -F]]);
  } else if (g.F && fr[g.F]) traco(fr[g.F]);
  for (const [a, b] of g.l || []) traco([cel(a, S), cel(b, S)]);
  for (const i of g.p) {
    const [cx, cy] = cel(i, S);
    // o ponto: um rabisco de duas voltas, raio ~1,8 cm
    for (let a = 0; a < Math.PI * 4; a += 0.7) out.push([cx + Math.cos(a) * 0.018 * (1 - a / 16) + j(), cy + Math.sin(a) * 0.018 * (1 - a / 16) + j()]);
  }
  return out;
}
