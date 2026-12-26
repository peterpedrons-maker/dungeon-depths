// AS CASAS DA PAREDE LISA (cap. 7, s3): as medidas e a leitura do giz nelas, num sítio só: a sala (rooms/c7parede.ts) e o verificador (tools/verify_c7_parede.mjs) usam ESTE arquivo.
// São maiores que as do capítulo 4 (0,22 e 0,13): CONFIRMADO e BOATO diferem num ponto, e aqui a diferença é um fim do jogo.
//
// A LEITURA. O leitor das casas de pontos (gizPontos.js) quer cada linha a menos de 2 cm do sítio: para a lousa-painel, que põe os traços direitos, chega; à mão livre, com 1 cm de
// desvio em cada ponta, SALA só se lia uma vez em quatro. Aqui, o que ele não lê passa por um segundo leitor, que compara o desenho INTEIRO com cada símbolo do léxico: ajeita-o no
// lugar e no tamanho (pouco: 6 cm e um quinto), e aceita-o se todo o giz está perto do símbolo e todo o símbolo tem giz perto. Um ponto a mais, a menos ou noutra covinha não passa.
import { lerPontos, desenhar, assinatura } from './gizPontos.js';
const S = 0.17;
export const CASA7 = { s: S, f: (S * 22) / 13, passo: 0.68 }; // passo da grade, meia moldura, distância entre as casas da fila (m)
const F = CASA7.f;
const PERTO = 0.056; // (m) o giz e o símbolo estão no mesmo sítio
const cel = (i) => [((i % 3) - 1) * S, (1 - Math.floor(i / 3)) * S];
const A_MEIO = [{ p: [0, 3, 5], l: [[3, 5]] }, { p: [2, 3, 5], l: [[3, 5]] }]; // a PERGUNTA com um só dos dois pontos (nenhum símbolo do léxico tem esta forma)

// as covinhas por onde passa uma linha sem ela lá acabar
const passa = (g) => {
  const out = new Set();
  const duas = new Set(); // (onde se cruzam duas linhas o giz já é mais denso)
  for (const [a, b] of g.l || []) for (let i = 0; i < 9; i++) {
    if (i === a || i === b) continue;
    const [[ax, ay], [bx, by], [x, y]] = [cel(a), cel(b), cel(i)];
    if (Math.abs((bx - ax) * (y - ay) - (by - ay) * (x - ax)) < 1e-6 && (x - ax) * (x - bx) + (y - ay) * (y - by) < 0) (out.has(i) ? duas : out).add(i);
  }
  for (const [a, b] of g.l || []) out.delete(a), out.delete(b);
  for (const i of duas) out.delete(i);
  return out;
};
let formas = null;
function molda(lex) {
  if (formas?.lex === lex) return formas.l;
  const l = [];
  const vistas = new Map();
  const poe = (id, g, simples) => {
    const sig = assinatura(g, true);
    const ja = vistas.get(sig);
    if (ja) {
      if (simples && !ja.simples) Object.assign(ja, { id, simples }); // (com a mesma forma, vale a que não tem anel nem é pequena, como no outro leitor)
      return;
    }
    const pts = [...new Set([...g.p, ...(g.ring || [])])];
    const no = passa(g);
    const f = { id, simples, pts: desenhar({ F: g.F, l: g.l, p: pts }, S, F), nos: [...no], cheios: [...no].filter((i) => pts.includes(i)) };
    vistas.set(sig, f);
    l.push(f);
  };
  for (const w of lex) if (w.g) poe(w.id, w.g, !!assinatura(w.g));
  for (const g of A_MEIO) poe(null, g, true);
  formas = { lex, l };
  return l;
}
// o índice do mais perto (e a distância ao quadrado, em `d2`)
let d2 = 0;
const maisPerto = (x, y, l) => {
  let b = 0;
  d2 = Infinity;
  for (let i = 0; i < l.length; i++) {
    const u = l[i][0] - x;
    const v = l[i][1] - y;
    const e = u * u + v * v;
    if (e < d2) [b, d2] = [i, e];
  }
  return b;
};
const LONGE = 0.13 ** 2; // (daqui, ajeitar não chega)
// há um ponto cheio perto da covinha `i`, por onde passa uma linha? O giz ali é mais denso do que na linha dos dois lados: um toque só não chega, um rabisco sim
const RB = 0.036;
const cheio = (pts, i) => {
  const [x, y] = cel(i);
  const n = (r0, r1) => pts.filter(([u, v]) => ((d) => d >= r0 && d < r1)(Math.hypot(u - x, v - y))).map(([a, b]) => pts.reduce((c, [u, v]) => c + ((u - a) ** 2 + (v - b) ** 2 < RB * RB ? 1 : 0), 0)).sort((a, b) => a - b);
  const lado = n(0.065, 0.11);
  return (n(0, 0.05).at(-1) ?? 0) >= Math.max(6, 1.5 * (lado[lado.length >> 1] ?? 3) + 0.5);
};

// O RESTO: o que a borracha deixou, ou um toque sem querer. Até quatro grãos no mesmo sítio não são escrita (o ponto cheio mais pequeno tem dezoito): a casa conta como vazia, e um cisco na casa
// de cima não estraga o que se escreveu certo embaixo
export const RESTO = { graos: 4, larg: 0.06 };
export function resto(pts) {
  if (!pts.length || pts.length > RESTO.graos) return false;
  return [0, 1].every((e) => Math.max(...pts.map((p) => p[e])) - Math.min(...pts.map((p) => p[e])) < RESTO.larg);
}

// `pts`: [u, v] em metros, do meio da casa. `id` = o símbolo (ou null: não se lê); `quase` = é a PERGUNTA com um só dos dois pontos
export function leCasa7(pts, lex) {
  if (!pts.length) return { id: null, quase: false };
  const r = lerPontos(pts, S, F, lex, true);
  // (o dele só vale se nada ficou de fora: com a linha um nada torta, ele lia CONFIRMADO como MENOS, que são os mesmos três pontos sem ela)
  const dele = r.id && molda(lex).find((f) => f.id === r.id);
  if (dele && pts.every(([u, v]) => (maisPerto(u, v, dele.pts), d2 < 0.045 ** 2)) && dele.nos.every((i) => cheio(pts, i) === dele.cheios.includes(i))) return { id: r.id, quase: false };
  let melhor = null;
  let segundo = Infinity;
  for (const f of molda(lex)) {
    let q = pts;
    let [k, dx, dy] = [1, 0, 0];
    let custo = 0;
    let fora = false;
    for (let volta = 0; volta < 5; volta++) {
      // cada pedaço de giz com o pedaço de símbolo mais perto, e ao contrário
      const pares = [];
      let pior = 0;
      custo = 0;
      for (let i = 0; i < q.length && pior < LONGE; i++) {
        const j = maisPerto(q[i][0], q[i][1], f.pts);
        pares.push([pts[i], f.pts[j]]);
        if (d2 > pior) pior = d2;
        custo += d2 / q.length;
      }
      for (let i = 0; i < f.pts.length && pior < LONGE; i++) {
        const t = f.pts[i];
        const j = maisPerto(t[0], t[1], q);
        pares.push([pts[j], t]);
        if (d2 > pior) pior = d2;
        custo += d2 / f.pts.length;
      }
      fora = pior > PERTO * PERTO;
      if (pior >= LONGE || volta === 4) break;
      const n = pares.length;
      const m = pares.reduce((a, [p, t]) => [a[0] + p[0] / n, a[1] + p[1] / n, a[2] + t[0] / n, a[3] + t[1] / n], [0, 0, 0, 0]);
      let [c, v] = [0, 1e-9];
      for (const [p, t] of pares) {
        c += (p[0] - m[0]) * (t[0] - m[2]) + (p[1] - m[1]) * (t[1] - m[3]);
        v += (p[0] - m[0]) ** 2 + (p[1] - m[1]) ** 2;
      }
      k = Math.max(0.83, Math.min(1.2, c / v));
      const lim = (x) => Math.max(-0.06, Math.min(0.06, x));
      dx = lim(m[2] - k * m[0]);
      dy = lim(m[3] - k * m[1]);
      q = pts.map(([u, w]) => [u * k + dx, w * k + dy]);
    }
    if (fora || f.nos.some((i) => cheio(q, i) !== f.cheios.includes(i))) continue;
    if (!melhor || custo < melhor.custo) [segundo, melhor] = [melhor?.custo ?? Infinity, { f, custo }];
    else segundo = Math.min(segundo, custo);
  }
  if (!melhor || segundo < melhor.custo * 1.4) return { id: null, quase: false }; // (entre dois símbolos, a parede não escolhe)
  return { id: melhor.f.id, quase: !melhor.f.id };
}

// A LOUSA-PAINEL DE ESCREVER: o que lá se liga, sem mira fina. `linhas` = pares de covinhas ('a,b', a < b), `pontos` = covinhas cheias, `lados` = os lados da moldura (T, R, B, L).
// Toca-se numa covinha e noutra: a linha entre as duas (e segue-se da segunda); duas vezes na mesma: o ponto cheio; num lado: o lado. Tocar outra vez o que já lá está tira-o.
export const LADOS = ['T', 'R', 'B', 'L'];
export function toca(q, i) {
  const vira = (l, x) => (l.includes(x) ? l.filter((y) => y !== x) : [...l, x]);
  if (i >= 9) return { ...q, lados: vira(q.lados, LADOS[i - 9]), de: -1 };
  if (q.de < 0) return { ...q, de: i };
  if (q.de === i) return { ...q, pontos: vira(q.pontos, i), de: -1 };
  return { ...q, linhas: vira(q.linhas, q.de < i ? `${q.de},${i}` : `${i},${q.de}`), de: i };
}
export function traca(q) {
  const out = desenhar({ p: q.pontos, l: q.linhas.map((k) => k.split(',').map(Number)) }, S, F);
  const c = { T: [-F, F, F, F], R: [F, F, F, -F], B: [F, -F, -F, -F], L: [-F, -F, -F, F] };
  for (const k of q.lados) {
    const [ax, ay, bx, by] = c[k];
    const n = Math.round((2 * F) / 0.02);
    for (let i = 0; i <= n; i++) out.push([ax + ((bx - ax) * i) / n, ay + ((by - ay) * i) / n]);
  }
  return out;
}
// o que já está riscado numa casa, no modo do painel (para continuar o que se começou à mão)
export function doGiz(pts, lex) {
  // (um símbolo já lido entra direito: à mão livre, um traço torto perdia linhas ao reabrir)
  const w = lex.find((q) => q.g && q.id === (pts.length ? leCasa7(pts, lex).id : null));
  if (w) pts = desenhar({ ...w.g, p: [...new Set([...w.g.p, ...(w.g.ring || [])])] }, S, F);
  const r = lerPontos(pts, S, F, lex, true);
  const pontas = new Set(r.linhas.flatMap((k) => k.split(',').map(Number)));
  const m = { full: 'TRBL', U: 'RBL', N: 'TRL', R: 'TBL', L: 'TRB', V: 'RL', '': '' }[r.moldura] ?? '';
  const no = r.linhas.length ? [...Array(9).keys()].filter((i) => !pontas.has(i) && r.pontos.includes(i)) : r.pontos;
  return { linhas: r.linhas, pontos: no, lados: [...m], de: -1 };
}
