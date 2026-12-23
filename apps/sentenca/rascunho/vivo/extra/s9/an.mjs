import { vira } from '/home/user/dungeon-depths/apps/sentenca/src/scene/relogioRegra.js';
// nós: id -> {t:'L'|'S'|'N'|'R'|'m', n0}, lanes [a,b,len]
export function enumera(G, visita, max = 5e6) {
  const adj = {};
  for (const id in G.nos) adj[id] = [];
  for (const [a, b, l] of G.lanes) { adj[a].push([b, l]); adj[b].push([a, l]); }
  const ids = Object.keys(G.nos), tb = ids.filter((i) => G.nos[i].t === 'R');
  let nb = 0;
  const go = (s) => {
    for (;;) {
      while (s.pend.length) {
        const v = s.pend[s.pend.length - 1];
        if (s.out[v] === undefined) {
          const k = adj[v].length;
          for (let m = 0; m < 1 << k; m++) go({ ...s, d: { ...s.d }, h: { ...s.h }, p: s.p.slice(), pend: s.pend.slice(), out: { ...s.out, [v]: adj[v].filter((_, i) => (m >> i) & 1) }, vis: new Map() });
          return;
        }
        s.pend.pop();
        for (const [b, l] of s.out[v]) s.p.push([s.t + l, b]);
      }
      const fim = (como) => { if (++nb > max) throw new Error('demais'); visita({ como, t: s.t, d: s.d, h: s.h, out: s.out, n: s.zero, antes: s.antes, luzes: s.p.length }); };
      if (!s.p.length) return fim('morre');
      const t = Math.min(...s.p.map((x) => x[0]));
      const ch = [...new Set(s.p.filter((x) => x[0] === t).map((x) => x[1]))];
      s.p = s.p.filter((x) => x[0] !== t);
      s.t = t;
      s.antes = { ...s.d };
      let S = false, N = false;
      for (const v of ch) {
        const x = G.nos[v];
        if (x.t === 'S') S = true;
        else if (x.t === 'N') N = true;
        else if (x.t === 'm') s.pend.push(v);
        else if (x.t === 'R') { const r = vira(s.d[v]); s.d[v] = r.n; s.h[v]++; if (r.bate) s.pend.push(v); }
      }
      if (N && s.zero === undefined && tb.every((i) => s.d[i] === 0)) s.zero = t;
      if (S) return fim('fecho');
      const k = tb.map((i) => s.d[i]).join('') + '|' + s.pend.join() + '|' + s.p.map((x) => x[0] - t + x[1]).sort().join();
      if (s.vis.has(k)) return fim('volta');
      s.vis.set(k, 1);
    }
  };
  go({ t: 0, d: Object.fromEntries(tb.map((i) => [i, G.nos[i].n0])), h: Object.fromEntries(tb.map((i) => [i, 0])), p: [], pend: ['L'], out: {}, vis: new Map() });
  return nb;
}
if (process.argv[2]) {
  const nos = { L: { t: 'L' }, S: { t: 'S' }, A: { t: 'R', n0: 5 }, B: { t: 'R', n0: 3 }, C: { t: 'R', n0: 4 }, D: { t: 'R', n0: 3 }, a: { t: 'm' }, b: { t: 'm' } };
  const lanes = [['L', 'a', 1], ['a', 'A', 1], ['a', 'b', 2], ['A', 'B', 2], ['B', 'b', 1], ['B', 'C', 1], ['b', 'D', 1], ['D', 'C', 1], ['C', 'S', 2]];
  const roda = (G, quer) => {
    const c = {}; const sol = []; const zero = []; const alvo = new Map(); let maxT = 0;
    const nb = enumera(G, (r) => {
      c[r.como] = (c[r.como] ?? 0) + 1; maxT = Math.max(maxT, r.t);
      if (r.como === 'fecho') { const k = Object.values(r.d).join(''), a = Object.values(r.antes).join(''); for (const x of new Set([k, a])) alvo.set(x, (alvo.get(x) ?? 0) + 1); if (k === quer || a === quer) sol.push(r); }
      if (r.n !== undefined) zero.push([r.n, JSON.stringify(Object.fromEntries(Object.entries(r.out).map(([k, v]) => [k, v.map((x) => x[0]).join('')])))]);
    });
    console.log(nb, c, 'maxT', maxT, 'alvos', alvo.size, 'únicos', [...alvo].filter((x) => x[1] === 1).length, 'soluções', sol.length);
    for (const r of sol.slice(0, 4)) console.log(r.t, JSON.stringify(r.h), JSON.stringify(r.d), JSON.stringify(r.antes), r.luzes, Object.entries(r.out).map(([k, v]) => k + '>' + v.map((x) => x[0]).join('')).join(' '));
    return zero;
  };
  roda({ nos, lanes }, '3500');
  for (const [x, l] of [['A', 2], ['A', 1], ['B', 3], ['B', 2], ['a', 1], ['b', 1], ['D', 1], ['C', 1]]) {
    console.log('— N em', x, l);
    const z = roda({ nos: { ...nos, N: { t: 'N' } }, lanes: [...lanes, [x, 'N', l]] }, '3500');
    console.log('zeros', z.length, z.sort((a, b) => a[0] - b[0]).slice(0, 3).join(' ; '));
  }
}
