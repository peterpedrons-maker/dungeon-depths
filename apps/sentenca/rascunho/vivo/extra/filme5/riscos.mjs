globalThis.window ??= globalThis; globalThis.location ??= { search: '', href: 'http://x/', pathname: '/' }; globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} }; globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {} }); globalThis.addEventListener ??= () => {}; globalThis.document ??= { createElement: () => ({ getContext: () => ({ createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }), putImageData() {} }), style: {} }), documentElement: { style: {} }, addEventListener() {}, body: { style: {} } };
const M = await import('./confere_pac.mjs'); const B = M.BANCO5; const ok = new Map(); B.forEach((p, n) => p.forEach((f) => ok.set(f.join(' '), n + 1))); B.forEach((p, n) => ok.set(p[0].slice(1).join(' ') + '', n + 1));
const tela = M.makeTela(); tela.resize(320, 180); 
const s0=globalThis;
M.FILME5.planos.forEach((P) => { const ev = new Set(); let ant = new Map(); const ab = new Map();
  for (let t = 0; t < P.d; t += 1 / 24) { globalThis.__N = []; tela.pinta(P.f(t, Math.floor(t * 12)), Math.floor(t * 12)); 
    for (const [Ts, tt] of globalThis.__N) Ts.forEach((T) => T.gs.forEach((g, i) => g.tr.forEach((r, j) => { if (r.t0 > -1e8 && tt > r.t0 && tt < r.t1) { const k = T.x0.toFixed(2) + '|' + i + '|' + j + '|' + g.id; if (!ab.has(k)) ab.set(k, [t, t]); ab.get(k)[1] = t; } }))); }
  console.log(P.nr, [...ab].map(([k, [a, b]]) => `${Math.round(a * 1000)}-${Math.round(b * 1000 + 42)}`).join(' ')); });
