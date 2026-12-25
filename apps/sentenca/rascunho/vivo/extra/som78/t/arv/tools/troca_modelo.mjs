// O MODELO DA TROCA (a face 4, EM VEZ DE) para os verificadores das salas do capítulo 4. Node puro, sem dependências; não é um verificador
// (o `verificar.mjs` só roda os `verify_*.mjs`). As regras são as de docs/REGRAS_FACES.md §2 com as decisões do Pedro de 20/12 (sem
// teletransporte; a marca não tem tempo e não atravessa salas) e a especificação do motor em docs/cap4/puzzles.md §M. Quando o motor existir
// (src/scene/engine/troca.ts), a regra do toque daqui e a dele têm de dizer o mesmo (tools/verify_troca.mjs, quando existir, confere).
//
// O que há aqui:
//   - lerSala: o bloco SALA de uma sala (do arquivo da sala, quando ele existir; antes, do docs/cap4/puzzles.md);
//   - toque: a regra dos dois toques (marcar, desmarcar, trocar, quicar);
//   - a geometria vista de cima: a linha de visão contra as paredes, o alcance do arremesso;
//   - criaJogo: o grafo de estados de uma sala (onde o jogador está, o que há em cada casa, a marca);
//   - as medidas da régua (docs/DIFICULDADE.md, L1): o caminho mais curto, os caminhos mínimos, o plano ao acaso, o andarilho cego, o «um por
//     um» e o explorador que mapeia os estados.
import { existsSync, readFileSync } from 'node:fs';

// ── o bloco SALA ──
// A sala, quando existir, guarda o bloco como as do capítulo 3: `const SALA = { ... }; // fim da SALA`. Antes, ele mora no projeto
// (docs/cap4/puzzles.md), num bloco ```json logo depois da linha `<!-- SALA:nome -->`.
export function lerSala(nome, arquivoSala) {
  const sala = new URL(`../src/scene/rooms/${arquivoSala}`, import.meta.url);
  if (existsSync(sala)) {
    const src = readFileSync(sala, 'utf8');
    const a = src.indexOf('\nconst SALA = ');
    const b = src.indexOf('; // fim da SALA', a);
    if (a >= 0 && b > a) return { SALA: JSON.parse(src.slice(a + '\nconst SALA = '.length, b)), fonte: `src/scene/rooms/${arquivoSala}` };
  }
  const doc = readFileSync(new URL('../docs/cap4/puzzles.md', import.meta.url), 'utf8');
  const m = doc.indexOf(`<!-- SALA:${nome} -->`);
  if (m < 0) throw new Error(`não achei o bloco SALA de ${nome} (nem em ${arquivoSala}, nem em docs/cap4/puzzles.md)`);
  const a = doc.indexOf('```json', m);
  const b = doc.indexOf('```', a + 7);
  return { SALA: JSON.parse(doc.slice(a + 7, b)), fonte: 'docs/cap4/puzzles.md' };
}

// ── a planta (tools/planta/planta_cap4.py, a fonte da planta aprovada) ──
// a linha `put(R4('1', 'Pedra Solta', ..., (x0, y0, x1, y1), (lado, pos, ...), (lado, pos, ...), ...))` de uma sala: a caixa no mundo, a entrada e
// a saída (o lado e a posição; a posição pode ser uma conta da ferramenta, e aí volta como texto)
export function plantaSala(num) {
  const src = readFileSync(new URL('./planta/planta_cap4.py', import.meta.url), 'utf8');
  const re = new RegExp(`put\\(R4\\('${num}', '[^']*', '[^']*', \\(([^)]*)\\), \\('([NSEW])', ([^,]+), '[NSEW]'\\), \\('([NSEW])', ([^,]+), '[NSEW]'\\)`);
  const m = src.match(re);
  if (!m) throw new Error(`não achei a sala ${num} em tools/planta/planta_cap4.py`);
  const rect = m[1].split(',').map(Number);
  const pos = (t) => (Number.isFinite(+t) ? +t : t.trim());
  return { rect, ent: { lado: m[2], pos: pos(m[3]) }, ext: { lado: m[4], pos: pos(m[5]) } };
}
// a posição de uma porta da planta nas coordenadas da sala (o lado e a coordenada ao longo da parede), pela origem do bloco SALA (`mundo.origem`:
// x do mundo = ox + x; y do mundo = oy + z; o norte do mundo é o y menor, o z negativo da sala)
export const portaLocal = (porta, origem) => (porta.lado === 'N' || porta.lado === 'S' ? { lado: porta.lado, x: typeof porta.pos === 'number' ? porta.pos - origem[0] : null } : { lado: porta.lado, z: typeof porta.pos === 'number' ? porta.pos - origem[1] : null });

// ── a regra do toque (REGRAS_FACES §2.1, regras 1, 3 e 4; puzzles.md §M.3) ──
// `st` = { z (a zona), c (o conteúdo de cada casa: índice da coisa ou -1), m (a casa marcada ou -1) }. `colar[i]` = o que cabe na casa i (a
// espécie e o colar; palavras: a família); `sob` = as casas em que o jogador está em cima ou dentro (não trocam); `segura` = as casas em que o
// eco está (não trocam). Devolve o estado novo e o que aconteceu: 'marca', 'desmarca', 'troca' ou 'quica'.
// `o.semVazio`: o modelo errado em que só coisa troca com coisa (a casa vazia não vale); `o.semColar`: o modelo errado em que tudo cabe em tudo.
export function toque(st, c, { colar, sob = [], segura = [], vazia = () => false }, o = {}) {
  if (sob.includes(c) || segura.includes(c)) return { st, r: 'quica' };
  if (st.m === -1) return { st: { ...st, m: c }, r: 'marca' };
  if (st.m === c) return { st: { ...st, m: -1 }, r: 'desmarca' };
  const m = st.m;
  if (sob.includes(m) || segura.includes(m)) return { st, r: 'quica' };
  if (!o.semColar && colar[m] !== colar[c]) return { st, r: 'quica' };
  if (o.semVazio && (st.c[m] < 0 || st.c[c] < 0)) return { st, r: 'quica' };
  if (vazia(m, c)) return { st, r: 'quica' };
  const cc = st.c.slice();
  [cc[m], cc[c]] = [cc[c], cc[m]];
  return { st: { ...st, c: cc, m: -1 }, r: 'troca', a: m, b: c };
}

// ── a geometria (vista de cima) ──
// as paredes são segmentos de altura inteira (rocha até o teto): cortam a visão e o voo. As grades cortam o voo e deixam ver.
const cruza = (p, q, a, b) => {
  const d = (u, v, w) => (v[0] - u[0]) * (w[1] - u[1]) - (v[1] - u[1]) * (w[0] - u[0]);
  const d1 = d(a, b, p);
  const d2 = d(a, b, q);
  const d3 = d(p, q, a);
  const d4 = d(p, q, b);
  return d1 * d2 < -1e-9 && d3 * d4 < -1e-9;
};
export const livre = (p, q, segs) => segs.every(([a, b]) => !cruza(p, q, a, b));
// o alcance do arremesso: a envoltória das parábolas de velocidade `v` (a mira calcula o arco, `arcTo`), saindo da mão (`mao` m acima dos pés)
// até um alvo `dy` metros acima dela: x = (v / g) · √(v² − 2 g dy). Sem contar a corrida (que só aumenta o alcance: por isso o «não alcança»
// de uma sala nunca depende do alcance, só das paredes)
export const alcance = (fis, dy) => {
  const q = fis.speed * fis.speed - 2 * fis.g * dy;
  return q <= 0 ? 0 : (fis.speed / fis.g) * Math.sqrt(q);
};
// os pontos de pé de uma zona (retângulos x0, z0, x1, z1), numa grade de `passo` m, fora dos `fora` (retângulos)
export function pontosDe(rects, fora = [], passo = 0.25, folga = 0.3) {
  const pts = [];
  for (const [x0, z0, x1, z1] of rects)
    for (let x = x0 + folga; x <= x1 - folga + 1e-9; x += passo)
      for (let z = z0 + folga; z <= z1 - folga + 1e-9; z += passo) if (!fora.some(([a, b, c, d]) => x > a - folga && x < c + folga && z > b - folga && z < d + folga)) pts.push([x, z]);
  return pts;
}

// ── o grafo de estados ──
// `J` = { casas: [ids], coisas: [ids], colar: [por casa], zonas: [ids], toca: { zona: [índices de casa] }, sob: { zona: [índices] },
//         inicio: { z, c, m }, passos(st) → [[rótulo, st novo, tipo, extra]], depois(st, tipo) → [st, motivo] (a recusa automática),
//         objetivo(st) → bool, custo(tipo, motivo) → s }
// `o` = os modelos errados (semEspera: a marca some quando o jogador muda de zona; semVazio; semColar; e os da sala, que `passos` lê).
export function criaJogo(J, o = {}) {
  const key = (s) => `${s.z}|${s.c.join(',')}|${s.m}`;
  const idx = new Map();
  const S = [];
  const A = []; // por estado: [rótulo, índice novo, tipo, motivo]
  const add = (s) => {
    const k = key(s);
    if (idx.has(k)) return idx.get(k);
    const i = S.length;
    idx.set(k, i);
    S.push(s);
    return i;
  };
  const start = add(J.inicio);
  const GOAL = add({ z: -1, c: [], m: -1 }); // a porta (o fim): absorvente
  for (let h = 0; h < S.length; h++) {
    const s = S[h];
    const as = [];
    A[h] = as;
    if (h === GOAL || J.objetivo(s)) continue;
    const zona = J.zonas[s.z];
    const ctx = { colar: J.colar, sob: J.sob[zona] ?? [] };
    for (const c of J.toca[zona] ?? []) {
      const r = toque(s, c, ctx, o);
      let ns = r.st;
      let mot = null;
      if (J.depois) [ns, mot] = J.depois(ns, 'toque');
      as.push([`${zona}:toque ${J.casas[c]}`, J.objetivo(ns) ? GOAL : add(ns), r.r, mot]);
    }
    // RECOLHER com o dado na mão desfaz a marca (puzzles.md §M.3, regra 5: o «cancelar» de longe; sem ele, uma marca numa casa que não se
    // alcança mais, de outro colar, trava todas as trocas do lugar em que se está). `o.semRecolher`: o modelo sem esse gesto
    if (s.m >= 0 && !o.semRecolher) {
      let ns = { ...s, m: -1 };
      let mot = null;
      if (J.depois) [ns, mot] = J.depois(ns, 'recolher');
      as.push([`${zona}:recolher (desfaz a marca)`, J.objetivo(ns) ? GOAL : add(ns), 'recolher', mot]);
    }
    for (const [rot, ns0, tipo, extra] of J.passos(s, o)) {
      let ns = ns0;
      let mot = extra ?? null;
      if (ns === 'GOAL') {
        as.push([rot, GOAL, tipo, mot]);
        continue;
      }
      if (o.semEspera && ns.z !== s.z) ns = { ...ns, m: -1 };
      if (J.depois) {
        let m2;
        [ns, m2] = J.depois(ns, tipo);
        mot = m2 ?? mot;
      }
      as.push([rot, J.objetivo(ns) ? GOAL : add(ns), tipo, mot]);
    }
  }
  return { S, A, start, GOAL, key, idx };
}

// o caminho mais curto (em ações) do começo ao fim; `evita(i)` corta estados
export function maisCurto(G, de = G.start, evita = () => false) {
  const prev = new Int32Array(G.S.length).fill(-2);
  const via = new Array(G.S.length);
  prev[de] = -1;
  const q = [de];
  for (let h = 0; h < q.length; h++) {
    const s = q[h];
    if (s === G.GOAL) break;
    for (const a of G.A[s]) {
      const n = a[1];
      if (prev[n] !== -2 || evita(n)) continue;
      prev[n] = s;
      via[n] = a;
      q.push(n);
    }
  }
  if (prev[G.GOAL] === -2) return null;
  const path = [];
  for (let s = G.GOAL; prev[s] !== -1; s = prev[s]) path.unshift([prev[s], via[s]]);
  return path; // [[estado de onde, ação], ...]
}
// a distância de todo estado até o fim (para saber quem fica preso e para enumerar os caminhos mínimos)
export function distAteFim(G) {
  const inv = Array.from({ length: G.S.length }, () => []);
  G.A.forEach((as, s) => as.forEach((a) => inv[a[1]].push(s)));
  const d = new Int32Array(G.S.length).fill(-1);
  d[G.GOAL] = 0;
  const q = [G.GOAL];
  for (let h = 0; h < q.length; h++) for (const p of inv[q[h]]) if (d[p] < 0) {
    d[p] = d[q[h]] + 1;
    q.push(p);
  }
  return d;
}
// todos os caminhos mínimos (até `max`), como listas de ações
export function caminhosMinimos(G, max = 5000) {
  const d = distAteFim(G);
  const out = [];
  const rec = (s, p) => {
    if (out.length >= max) return;
    if (s === G.GOAL) {
      out.push(p);
      return;
    }
    for (const a of G.A[s]) if (d[a[1]] >= 0 && d[a[1]] === d[s] - 1) rec(a[1], [...p, [s, a]]);
  };
  rec(G.start, []);
  return out;
}
// os estados alcançáveis do começo (sem a porta)
export function alcancaveis(G) {
  const vis = new Uint8Array(G.S.length);
  vis[G.start] = 1;
  const q = [G.start];
  for (let h = 0; h < q.length; h++) for (const a of G.A[q[h]]) if (!vis[a[1]]) {
    vis[a[1]] = 1;
    q.push(a[1]);
  }
  return q;
}

// ── as medidas da sorte (L1) ──
// o plano ao acaso: `n` ações sorteadas (cada uma entre as que o estado oferece) chegam ao fim
export function pPlano(G, n) {
  let pr = new Map([[G.start, 1]]);
  let hit = 0;
  for (let k = 0; k < n; k++) {
    const nx = new Map();
    for (const [s, p] of pr) {
      const as = G.A[s];
      for (const a of as) nx.set(a[1], (nx.get(a[1]) ?? 0) + p / as.length);
    }
    hit += nx.get(G.GOAL) ?? 0;
    nx.delete(G.GOAL);
    pr = nx;
  }
  return hit;
}
// um gerador pseudo-aleatório com semente (as medidas se repetem a cada rodada)
export const sorteio = (seed) => () => ((seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff) / 0x7fffffff);
// o ANDARILHO CEGO: a cada passo, uma ação ao acaso. O tempo médio até o fim: primeiro pelo sistema T = c + P·T (Gauss-Seidel, exato quando
// converge); quando o tempo é grande demais para convergir no orçamento, pela média de `runs` andanças sorteadas (a média de muitas; é uma
// estimativa, e o verificador diz qual dos dois foi)
export function andarilho(G, custo, rnd = sorteio(1), o = {}) {
  const N = G.S.length;
  const ordem = alcancaveis(G).filter((s) => s !== G.GOAL).reverse();
  const c = G.A.map((as) => as.map((a) => (custo ? custo(a) : 1)));
  const T = new Float64Array(N);
  const t0 = Date.now();
  for (let it = 0; Date.now() - t0 < (o.ms ?? 3000); it++) {
    let ch = 0;
    for (const s of ordem) {
      const as = G.A[s];
      if (!as.length) continue;
      let v = 0;
      for (let k = 0; k < as.length; k++) v += c[s][k] + T[as[k][1]];
      v /= as.length;
      ch = Math.max(ch, Math.abs(v - T[s]) / Math.max(1, v));
      T[s] = v;
    }
    if (ch < 1e-11) return { t: T[G.start], metodo: 'exato' };
  }
  const runs = o.runs ?? 300;
  let soma = 0;
  for (let r = 0; r < runs; r++) {
    let s = G.start;
    let t = 0;
    for (let n = 0; s !== G.GOAL && n < (o.teto ?? 2e7); n++) {
      const as = G.A[s];
      const k = Math.floor(rnd() * as.length);
      t += c[s][k];
      s = as[k][1];
    }
    soma += t;
  }
  return { t: soma / runs, metodo: `média de ${runs} andanças` };
}
// o «UM POR UM»: ao acaso, mas sempre uma ação ainda não tentada naquele estado, enquanto houver
export function umPorUm(G, custo, rnd, runs = 200, teto = 2e6) {
  let sN = 0;
  let sT = 0;
  for (let r = 0; r < runs; r++) {
    const tried = new Map();
    let s = G.start;
    let n = 0;
    let t = 0;
    while (s !== G.GOAL && n < teto) {
      const as = G.A[s];
      let tr = tried.get(s);
      if (!tr) tried.set(s, (tr = new Set()));
      const un = [];
      for (let i = 0; i < as.length; i++) if (!tr.has(i)) un.push(i);
      const i = un.length ? un[Math.floor(rnd() * un.length)] : Math.floor(rnd() * as.length);
      tr.add(i);
      t += custo(as[i]);
      s = as[i][1];
      n++;
    }
    sN += n;
    sT += t;
  }
  return { n: sN / runs, t: sT / runs };
}
// o EXPLORADOR: guarda tudo o que já viu (o estado a que cada ação leva) e vai sempre ao estado conhecido mais perto que ainda tem ação não
// tentada; para quando a porta abre. É o melhor testador que não lê (ele não sabe o que a sala quer: só mapeia)
export function explorador(G, custo, rnd, runs = 120) {
  let sN = 0;
  let sT = 0;
  for (let r = 0; r < runs; r++) {
    const known = new Map();
    let s = G.start;
    let n = 0;
    let t = 0;
    while (s !== G.GOAL) {
      const prev = new Map([[s, null]]);
      const q = [s];
      let alvo = null;
      for (let k = 0; k < q.length; k++) {
        const u = q[k];
        const kn = known.get(u) ?? new Map();
        if (kn.size < G.A[u].length) {
          alvo = u;
          break;
        }
        for (const [i, v] of kn) if (!prev.has(v)) {
          prev.set(v, [u, i]);
          q.push(v);
        }
      }
      if (alvo === null) break;
      const path = [];
      for (let u = alvo; prev.get(u) !== null; u = prev.get(u)[0]) path.unshift(prev.get(u));
      for (const [u, i] of path) {
        t += custo(G.A[u][i]);
        n++;
      }
      s = alvo;
      const kn = known.get(s) ?? new Map();
      known.set(s, kn);
      const un = [];
      for (let i = 0; i < G.A[s].length; i++) if (!kn.has(i)) un.push(i);
      const i = un[Math.floor(rnd() * un.length)];
      kn.set(i, G.A[s][i][1]);
      t += custo(G.A[s][i]);
      s = G.A[s][i][1];
      n++;
    }
    sN += n;
    sT += t;
  }
  return { n: sN / runs, t: sT / runs };
}
