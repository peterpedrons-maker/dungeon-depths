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
      if (N && tb.every((i) => s.d[i] === s.d[tb[0]])) { const q = s.d[tb[0]]; if (!s.zero?.[q]) s.zero = { ...s.zero, [q]: t }; }
      if (S || t > 90) return fim('fecho');
      const k = tb.map((i) => s.d[i]).join('') + '|' + s.pend.join() + '|' + s.p.map((x) => x[0] - t + x[1]).sort().join();
      if (s.vis.has(k)) return fim('volta');
      s.vis.set(k, 1);
    }
  };
  go({ t: 0, d: Object.fromEntries(tb.map((i) => [i, G.nos[i].n0])), h: Object.fromEntries(tb.map((i) => [i, 0])), p: [], pend: ['L'], out: {}, vis: new Map() });
  return nb;
}
