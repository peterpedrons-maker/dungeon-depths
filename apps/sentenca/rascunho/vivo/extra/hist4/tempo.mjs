import { performance } from 'node:perf_hooks';
globalThis.window = globalThis; globalThis.location = { search: '', href: 'http://x/', pathname: '/' }; globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} }; globalThis.matchMedia = () => ({ matches: false, addEventListener() {} }); globalThis.addEventListener = () => {};
const ctx = { createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }), putImageData() {} };
globalThis.document = { createElement: () => ({ getContext: () => ctx, style: {} }), documentElement: { style: {} }, addEventListener() {}, body: { style: {} } };
const M = await import(process.argv[2]); const tela = M.makeTela(); tela.resize(640, 360);
for (const x of process.argv.slice(3)) { const [h, k] = x.split(':').map(Number); const p = M.CONTOS[h].planos.find((p, i) => (p.nr ?? i + 1) === k); const a = []; const b = [];
  for (let t = 0, n = 0; t < p.d; t += 1 / 12, n++) { const t0 = performance.now(); const c = p.f(t, n); const t1 = performance.now(); tela.pinta(c, n); a.push(performance.now() - t0); b.push(t1 - t0); }
  const med = (v) => v.sort((x, y) => x - y)[v.length >> 1].toFixed(0); console.log(x, 'mediana', med(a), 'ms (a cena', med(b), 'ms)'); }
