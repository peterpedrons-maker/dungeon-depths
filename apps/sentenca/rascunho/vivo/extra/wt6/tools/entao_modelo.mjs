// O MODELO DE REFERÊNCIA DO DESLIZAR (a face 5, ENTÃO), escrito da regra em texto (docs/REGRAS_FACES.md §3.1 e §3.3), SEM ler nem importar o código
// do jogo (src/scene/entaoRegra.js). Não é um verificador: tools/verify_entao.mjs o usa para conferir a regra do jogo, e os verificadores das salas
// (tools/verify_c5_*.mjs) para provar os puzzles. Aqui tudo se faz de outro jeito, de propósito: o empurrão é geometria exata (projeção, retas contra
// círculos e caixas), não uma amostragem do caminho; a cadeia é uma fila de acontecimentos por TRECHO.
//
// A REGRA EM TEXTO
//  1. Uma parada é um ponto do chão. Do lugar em que está, o dado empurrado vai reto para a parada mirada e PARA NA PRIMEIRA que houver no caminho (a
//     menos de 0,3 m da linha). O caminho inteiro tem de ser polido e livre (o dado tem raio R; o que está mais alto que ele não o toca).
//  2. O rastro é a lista das paradas por onde ele passou. Quando uma peça do rastro ACONTECE, sai luz de CADA lugar dela no rastro para a parada
//     seguinte, a 2,5 m/s. Vale para os dois rastros vivos (o do dado, o do eco).
//  3. A luz chega: num marco, segue; numa peça já ligada, morre; numa apagada, liga-a, e ela acontece; numa de instante sem peso, dá o baque, e ela
//     acontece. Duas luzes que chegam à MESMA peça no mesmo instante são uma só: ela acontece uma vez (23/12).
//  4. Empate: o rastro do dado antes do do eco; no mesmo rastro, do começo para a ponta.

import { existsSync, readFileSync } from 'node:fs';

export const V = 2.5;
export const FOLGA = 0.3;

const perto = (a, b) => Math.abs(a - b) <= 0.06;

// ── 1. O EMPURRÃO ── `S` = { paradas: [{id, x, y?, z, tipo}], polido: [[x0, z0, x1, z1, y?]], solidos: [[x0, y0, z0, x1, y1, z1]], R }
export function desliza(S, de, para) {
  const P = new Map(S.paradas.map((p) => [p.id, p]));
  const a = P.get(de);
  const alvo = P.get(para);
  if (!a || !alvo || a === alvo || !perto(a.y ?? 0, alvo.y ?? 0)) return null;
  // no eixo do empurrão: s = metros à frente, l = de lado
  const D = Math.hypot(alvo.x - a.x, alvo.z - a.z);
  if (D === 0) return null;
  const e = [(alvo.x - a.x) / D, (alvo.z - a.z) / D];
  const eixo = (p) => ({ s: (p.x - a.x) * e[0] + (p.z - a.z) * e[1], l: Math.abs((p.x - a.x) * e[1] - (p.z - a.z) * e[0]) });
  const noCaminho = S.paradas
    .filter((p) => p !== a && p !== alvo && perto(p.y ?? 0, a.y ?? 0))
    .map((p) => ({ p, ...eixo(p) }))
    .filter((q) => q.s > 0 && q.s < D && q.l <= (S.folga ?? FOLGA))
    .sort((u, v) => u.s - v.s);
  const fim = noCaminho.length ? noCaminho[0].p : alvo;
  const m = Math.hypot(fim.x - a.x, fim.z - a.z);
  if (m < 0.2) return null;
  if (!coberto(S.polido, a, fim) || bate(S.solidos ?? [], a, fim, (S.R ?? 0.22) * 0.95, S.R ?? 0.22)) return null;
  return { id: fim.id, m };
}
// o segmento inteiro dentro da união dos retângulos: os intervalos de cada um, emendados
function coberto(polido, a, b) {
  const iv = [];
  for (const [x0, z0, x1, z1, y = 0] of polido) {
    if (!perto(y, a.y ?? 0)) continue;
    let [t0, t1] = [0, 1];
    let fora = false;
    for (const [p, q, lo, hi] of [[a.x, b.x, x0, x1], [a.z, b.z, z0, z1]]) {
      const d = q - p;
      if (Math.abs(d) < 1e-12) fora ||= p < lo - 1e-6 || p > hi + 1e-6;
      else {
        const [u, v] = d > 0 ? [(lo - p) / d, (hi - p) / d] : [(hi - p) / d, (lo - p) / d];
        t0 = Math.max(t0, u);
        t1 = Math.min(t1, v);
      }
    }
    if (!fora && t1 >= t0 - 1e-9) iv.push([t0, t1]);
  }
  iv.sort((p, q) => p[0] - q[0]);
  let ate = 0;
  if (!iv.length || iv[0][0] > 1e-6) return false;
  for (const [t0, t1] of iv) if (t0 <= ate + 1e-6) ate = Math.max(ate, t1);
  return ate >= 1 - 1e-6;
}
// o disco de raio r, andando de a a b, encosta em alguma caixa que esteja na altura do dado? (distância exata segmento-retângulo)
function bate(solidos, a, b, r, R) {
  const y = a.y ?? 0;
  return solidos.some(([x0, y0, z0, x1, y1, z1]) => y1 > y + 0.05 && y0 < y + 2 * R && distSegCaixa(a, b, x0, z0, x1, z1) < r);
}
function distSegCaixa(a, b, x0, z0, x1, z1) {
  // (a distância ao retângulo é convexa ao longo do segmento: busca ternária)
  const d = (t) => {
    const x = a.x + (b.x - a.x) * t;
    const z = a.z + (b.z - a.z) * t;
    return Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1));
  };
  let [lo, hi] = [0, 1];
  for (let i = 0; i < 80; i++) {
    const [p, q] = [lo + (hi - lo) / 3, hi - (hi - lo) / 3];
    if (d(p) <= d(q)) hi = q;
    else lo = p;
  }
  return Math.min(d(lo), d(hi), d(0), d(1));
}

// o grafo da sala: de cada parada, onde cada empurrão possível para (sem repetir)
export function grafo(S) {
  const G = new Map(S.paradas.map((p) => [p.id, []]));
  for (const p of S.paradas)
    for (const q of S.paradas) {
      if (p === q) continue;
      const r = desliza(S, p.id, q.id);
      if (r && !G.get(p.id).some((x) => x.id === r.id)) G.get(p.id).push(r);
    }
  return G;
}

// ── 2 e 3. A CADEIA ── `rastros` = até dois [ids]; `causas` = [{ id, t }] (a mão, a Casa); `ligadas` = as acesas no começo (e as que ficam com peso).
// Devolve o que aconteceu, em ordem: [{ id, t }] (os marcos também)
export function cadeia(S, rastros, causas, ligadas = [], ate = 60) {
  const P = new Map(S.paradas.map((p) => [p.id, p]));
  const lig = new Set(ligadas);
  const trechos = [];
  rastros.forEach((ids, r) => {
    for (let k = 0; ids && k + 1 < ids.length; k++) {
      const [a, b] = [P.get(ids[k]), P.get(ids[k + 1])];
      trechos.push({ r, k, de: a.id, para: b.id, s: Math.hypot(b.x - a.x, b.z - a.z) / V });
    }
  });
  const log = [];
  const fila = causas.map((c) => ({ t: c.t, id: c.id, tr: null })); // (o que ainda vai acontecer ou chegar)
  const antes = (a, b) => (Math.abs(a.t - b.t) > 1e-9 ? a.t < b.t : !a.tr || !b.tr ? !a.tr && !!b.tr : a.tr.r !== b.tr.r ? a.tr.r < b.tr.r : a.tr.k < b.tr.k);
  for (;;) {
    let i = -1;
    fila.forEach((q, j) => {
      if (i < 0 || antes(q, fila[i])) i = j;
    });
    if (i < 0 || fila[i].t > ate) return log;
    const [q] = fila.splice(i, 1);
    if (q.tr) for (let j = fila.length - 1; j >= 0; j--) if (fila[j].tr && fila[j].id === q.id && Math.abs(fila[j].t - q.t) <= 1e-6) fila.splice(j, 1);
    const p = P.get(q.id);
    if (p.tipo !== 'marco' && lig.has(p.id)) continue;
    if (p.tipo === 'estado') lig.add(p.id);
    log.push({ id: p.id, t: q.t });
    for (const tr of trechos) if (tr.de === p.id) fila.push({ t: q.t + tr.s, id: tr.para, tr });
    if (fila.length > corridas.max) corridas.max = fila.length;
  }
}
export const corridas = { max: 0 }; // (quantas luzes ao mesmo tempo, no pior caso, desde que se zerou)
// só o que se lê: a ordem em que as peças de estado ligaram (sem a causa)
export const historia = (S, rastros, fonte, ligadas = []) => {
  const E = new Set(S.paradas.filter((p) => p.tipo === 'estado').map((p) => p.id));
  return cadeia(S, rastros, [{ id: fonte, t: 0 }], ligadas).filter((a) => E.has(a.id) && a.id !== fonte);
};

// ── A PROVA FORTE ── todos os jeitos de a luz sair da `fonte` e ligar as peças de `ordem`, nesta ordem e SÓ elas, com QUANTOS rastros forem e com
// qualquer conjunto de trechos (é mais do que o jogador pode desenhar: se aqui há um jeito só, na sala há no máximo um). A luz que chega primeiro a
// cada parada é a que conta (depois, ou a peça já está ligada, ou o marco repete o que já mandou). `margem` = metros entre uma peça e a seguinte.
// Devolve as ÁRVORES DA LUZ distintas: o caminho por onde a luz chegou primeiro a cada peça (os trechos que não levam a peça nenhuma não contam)
export function arvores(G, tipo, fonte, ligadas, ordem, margem = 0.375, max = 1e7) {
  const lig = new Set(ligadas);
  const achadas = new Map();
  let nos = 0;
  const anda = (vistos, fila, n, ultimo) => {
    if (++nos > max) throw new Error('árvore grande demais');
    if (n === ordem.length) {
      // (falta só garantir que nada mais liga: com os trechos que sobraram fora, nada liga; a fila pendente só pode ter marcos ou peças já ligadas)
      const uso = [];
      for (const w of ordem) for (let x = w; x !== fonte; x = vistos.get(x).de) uso.push(`${vistos.get(x).de}>${x}`);
      const k = [...new Set(uso)].sort().join(' ');
      if (!achadas.has(k)) achadas.set(k, ordem.map((w) => vistos.get(w).m));
      // (e segue: a fila pode trazer uma peça a mais; o jeito sem ela já foi contado)
      return;
    }
    if (!fila.length) return;
    let i = 0;
    for (let j = 1; j < fila.length; j++) if (fila[j].m < fila[i].m) i = j;
    const q = fila[i];
    const resto = fila.filter((_, j) => j !== i);
    if (vistos.has(q.id)) return anda(vistos, resto, n, ultimo);
    if (lig.has(q.id)) return anda(vistos, resto, n, ultimo);
    let [n2, u2] = [n, ultimo];
    if (tipo(q.id) === 'estado') {
      if (q.id !== ordem[n] || q.m - ultimo < margem) return;
      [n2, u2] = [n + 1, q.m];
    }
    const v2 = new Map(vistos).set(q.id, { de: q.de, m: q.m });
    abre(v2, resto, n2, u2, q.id, q.m);
  };
  const abre = (vistos, fila, n, ultimo, id, m) => {
    const sai = G.get(id).filter((x) => !vistos.has(x.id) && !lig.has(x.id));
    for (let s = 0; s < 1 << sai.length; s++) anda(vistos, [...fila, ...sai.filter((_, j) => s & (1 << j)).map((x) => ({ id: x.id, de: id, m: m + x.m }))], n, ultimo);
  };
  abre(new Map([[fonte, { de: null, m: 0 }]]), [], 0, 0, fonte, 0);
  return [...achadas].map(([k, ms]) => ({ trechos: k.split(' '), ms }));
}

// um sorteio que se repete (as contas da sorte dão o mesmo número toda vez)
export function dados(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// lê o bloco `const SALA = { ... }; // fim da SALA` de uma sala do jogo (JSON puro)
export function leBloco(src, nome = 'SALA') {
  const a = src.indexOf(`const ${nome} = {`);
  const b = src.indexOf(`; // fim da ${nome}`, a);
  if (a < 0 || b < 0) throw new Error(`não achei o bloco ${nome}`);
  return JSON.parse(src.slice(a + `const ${nome} = `.length, b));
}
// as paradas e as faixas polidas de um bloco SALA do capítulo 5 (nós em metros; `faixas` = [de, para], retas no eixo; `larg` = a largura da faixa)
export function salaDe(B) {
  const P = new Map(B.paradas.map((p) => [p.id, p]));
  const h = B.larg / 2;
  const polido = B.faixas.map(([a, b]) => {
    const [p, q] = [P.get(a).p, P.get(b).p];
    return [Math.min(p[0], q[0]) - h, Math.min(p[1], q[1]) - h, Math.max(p[0], q[0]) + h, Math.max(p[1], q[1]) + h, 0];
  });
  return { paradas: B.paradas.map((p) => ({ id: p.id, x: p.p[0], y: 0, z: p.p[1], tipo: p.tipo })), polido, solidos: B.solidos ?? [], R: 0.22 };
}

// ── A LEITURA RÁPIDA de um conjunto de trechos ── quando a luz chega primeiro a cada parada (em metros), saindo da `fonte`. É a mesma conta da
// `cadeia`, sem as voltas repetidas (os verificadores conferem que as duas dizem o mesmo). Devolve as peças de estado que ligam: [{ id, m }], em ordem
export function luz(trechos, tipo, fonte, ligadas) {
  const lig = new Set(ligadas);
  const d = new Map([[fonte, 0]]);
  const feito = new Set();
  for (;;) {
    let u = null;
    for (const [k, v] of d) if (!feito.has(k) && (u === null || v < d.get(u))) u = k;
    if (u === null) break;
    feito.add(u);
    for (const [a, b, m] of trechos) if (a === u && !lig.has(b) && b !== fonte && d.get(u) + m < (d.get(b) ?? Infinity)) d.set(b, d.get(u) + m);
  }
  return [...d].filter(([k]) => k !== fonte && tipo(k) === 'estado').map(([id, m]) => ({ id, m })).sort((a, b) => a.m - b.m);
}
// todos os passeios do dado, de `de`, com 1 a K empurrões (para cada um: f(ids, trechos, p), com p = a chance de quem empurra ao acaso fazê-lo)
export function passeios(G, de, K, f, pode = () => true) {
  const anda = (ids, tr, p) => {
    if (tr.length) f(ids, tr, p);
    if (tr.length === K) return;
    const sai = G.get(ids.at(-1)).filter((x) => pode(x.id, ids));
    for (const x of sai) anda([...ids, x.id], [...tr, [ids.at(-1), x.id, x.m]], p / sai.length);
  };
  anda([de], [], 1);
}
// a história aceita: as peças de `ordem`, nesta ordem, só elas, e nunca duas juntas (menos de `JUNTAS` s uma da outra)
export const JUNTAS = 0.15;
export const aceita = (h, ordem) => h.length === ordem.length && h.every((x, i) => x.id === ordem[i] && (i === 0 || x.m - h[i - 1].m > JUNTAS * V));

// ── O CHÃO DO JOGADOR ── uma malha de 10 cm: aonde ele chega andando de `de`, com o raio dele (0,3 m), sem entrar em `rects`
export function chega(caixa, rects, de, r = 0.3) {
  const n = 0.1;
  const W = Math.round((caixa.X1 - caixa.X0) / n);
  const Hh = Math.round((caixa.Z1 - caixa.Z0) / n);
  const livre = (i, j) => {
    const [x, z] = [caixa.X0 + (i + 0.5) * n, caixa.Z0 + (j + 0.5) * n];
    if (i < 0 || j < 0 || i >= W || j >= Hh || x < caixa.X0 + r || x > caixa.X1 - r || z < caixa.Z0 + r || z > caixa.Z1 - r) return false;
    return !rects.some(([x0, z0, x1, z1]) => Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1)) < r);
  };
  const cel = ([x, z]) => [Math.floor((x - caixa.X0) / n), Math.floor((z - caixa.Z0) / n)];
  const vis = new Set();
  const fila = [cel(de)];
  if (!livre(...fila[0])) return () => false;
  vis.add(fila[0].join());
  while (fila.length) {
    const [i, j] = fila.pop();
    for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) if (!vis.has(`${a},${b}`) && livre(a, b)) vis.add(`${a},${b}`), fila.push([a, b]);
  }
  return (p, perto = 0) => {
    if (!perto) return vis.has(cel(p).join());
    const [ci, cj] = cel(p);
    const k = Math.ceil(perto / n);
    for (let i = ci - k; i <= ci + k; i++) for (let j = cj - k; j <= cj + k; j++) if (Math.hypot(i - ci, j - cj) * n <= perto && vis.has(`${i},${j}`)) return true;
    return false;
  };
}

// ── AS SALAS DO CAPÍTULO 5 ── o bloco SALA de uma sala: do arquivo dela, quando existir; antes, do projeto (docs/cap5/puzzles.md)
export function lerSala(nome) {
  const arq = new URL(`../src/scene/rooms/${nome}.ts`, import.meta.url);
  if (existsSync(arq)) return { SALA: leBloco(readFileSync(arq, 'utf8')), fonte: `src/scene/rooms/${nome}.ts` };
  const doc = readFileSync(new URL('../docs/cap5/puzzles.md', import.meta.url), 'utf8');
  const m = doc.indexOf(`<!-- SALA:${nome} -->`);
  if (m < 0) throw new Error(`não achei o bloco SALA de ${nome}`);
  const a = doc.indexOf('```json', m);
  return { SALA: JSON.parse(doc.slice(a + 7, doc.indexOf('```', a + 7))), fonte: 'docs/cap5/puzzles.md' };
}
// a sala `num` na planta aprovada (tools/planta/planta_cap5.py), as linhas put(R5('1', nome, tipo, (x0, y0, x1, y1), (lado, pos, de), (lado, pos, para), ...
export const plantaJogo = (nome) => JSON.parse(readFileSync(new URL('../src/scene/planta_cap5.json', import.meta.url), 'utf8')).salas.find((s) => s.n === nome);
// as palavras que o jogador já aprendeu até o fim do capítulo 4 (as listas dos verificadores do vocabulário, lidas sem copiar)
export function vocabulario() {
  const FORTES = new Set(['efeito', 'demo', 'rotulo', 'figura', 'dado', 'deducao', 'pergunta']);
  const m = (canal, ...ws) => ws.map((w) => ({ w, canal }));
  const NUM = (...n) => n.map((x) => `n${x}`);
  const V = new Map();
  for (const [arq, nome] of [['verify_vocabulario', 'CAP1'], ['verify_c2_vocabulario', 'CAP2'], ['verify_c3_vocabulario', 'CAP3'], ['verify_c4_vocabulario', 'CAP4']]) {
    const src = readFileSync(new URL(`./${arq}.mjs`, import.meta.url), 'utf8');
    const a = src.indexOf(`const ${nome} = [`);
    const b = src.indexOf('\n];', a);
    if (a < 0 || b < 0) throw new Error(`não achei ${nome} em ${arq}`);
    for (const s of new Function('m', 'NUM', `return ${src.slice(a + `const ${nome} = `.length, b + 2)};`)(m, NUM))
      for (const x of s.mostra ?? []) {
        const v = V.get(x.w) ?? { vezes: 0, fortes: 0, onde: [] };
        v.vezes++;
        if (FORTES.has(x.canal)) v.fortes++;
        v.onde.push(s.sala);
        V.set(x.w, v);
      }
  }
  return V;
}
// o que os dois verificadores conferem igual: a geometria das paradas e das faixas, e a regra do jogo contra o modelo, sala por sala
export function confereChao(B, S, check, empurrao) {
  const P = S.paradas;
  let perto = Infinity;
  for (const a of P) for (const b of P) if (a !== b) perto = Math.min(perto, Math.hypot(a.x - b.x, a.z - b.z));
  check(perto >= 1.2, `as paradas ficam a ${perto.toFixed(2)} m ou mais umas das outras (o mínimo é 1,2): nenhuma pede mira fina`);
  const { X0, X1, Z0, Z1 } = B.caixa;
  check(P.every((p) => p.x > X0 + 0.5 && p.x < X1 - 0.5 && p.z > Z0 + 0.5 && p.z < Z1 - 0.5), 'todas dentro da caixa da planta, a mais de meio metro das paredes');
  const G = grafo(S);
  const liga = [...G].flatMap(([a, v]) => v.map((x) => [a, x.id].sort().join('-')));
  const fx = B.faixas.map((f) => [...f].sort().join('-'));
  check(new Set(liga).size === fx.length && fx.every((f) => liga.includes(f)), `os empurrões possíveis são as ${fx.length} faixas polidas que se veem no chão, nenhum a mais nem a menos`);
  let igual = true;
  for (const a of P)
    for (const b of P) {
      if (a === b) continue;
      const m = desliza(S, a.id, b.id);
      const j = empurrao(P, S.polido, S.solidos, a.id, b.id, S.R);
      if ((j?.id ?? null) !== (m?.id ?? null) || (j && Math.abs(j.m - m.m) > 1e-6)) igual = false;
    }
  check(igual, 'a regra do jogo (entaoRegra.js) dá os mesmos empurrões que o modelo');
// (o fio de navalha: quem mira uma parada do outro lado da sala pode passar rente a uma vizinha; o que não pode é a tolerância criar ou tirar um empurrão)
  const mapa = (o) => [...grafo({ ...S, ...o })].flatMap(([a, v]) => v.map((x) => `${a}>${x.id}`)).sort().join(' ');
  const mais = { R: S.R + 0.05, polido: S.polido.map(([a, b, c, d, y]) => [a + 0.05, b + 0.05, c - 0.05, d - 0.05, y]) };
  const base = mapa({});
  check([mais, { folga: 0.25 }, { folga: 0.35 }, { ...mais, folga: 0.25 }, { ...mais, folga: 0.35 }].every((o) => mapa(o) === base), 'os empurrões possíveis não dependem de centímetros: com o dado 5 cm mais gordo, as faixas 5 cm mais estreitas e a tolerância de 0,3 m em 0,25 ou 0,35, são os mesmos');
  check([...G].every(([, v]) => v.every((x) => Math.abs(x.m - Math.round(x.m)) < 1e-9)), 'todos os trechos têm metros inteiros: o tempo se conta no chão');
  return G;
}
