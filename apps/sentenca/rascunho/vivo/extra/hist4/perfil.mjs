globalThis.window = globalThis; globalThis.location = { search: '', href: 'http://x/', pathname: '/' }; globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} }; globalThis.matchMedia = () => ({ matches: false, addEventListener() {} }); globalThis.addEventListener = () => {};
const ctx = { createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }), putImageData() {} };
globalThis.document = { createElement: () => ({ getContext: () => ctx, style: {} }), documentElement: { style: {} }, addEventListener() {}, body: { style: {} } };
const M = await import(process.argv[2]); const tela = M.makeTela(); tela.resize(640, 360);
const p = M.CONTOS[4].planos.find((q) => q.nr === +process.argv[3]);
const med = (v) => v.sort((x, y) => x - y)[v.length >> 1].toFixed(1);
const c0 = p.f(2, 24);
c0.g.forEach((g, n) => { const a = []; for (let k = 0; k < 25; k++) { const c = p.f(2 + k * 0.02, 24); const t0 = performance.now(); tela.pinta({ ...c, g: [c.g[n]] }, 24); a.push(performance.now() - t0); } console.log(n, 'itens', g.i.length, med(a), 'ms'); });
{ const a = []; for (let k = 0; k < 25; k++) { const t0 = performance.now(); tela.pinta({ g: [] }, 24); a.push(performance.now() - t0); } console.log('vazio', med(a)); }
