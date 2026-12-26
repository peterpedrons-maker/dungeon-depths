// node mede6.mjs <pacote> <larg> <alt> <h:plano>...  -> ms por quadro (mediana, media, p95), 12 passos/s em ordem, 1 volta de aquecimento parcial
globalThis.window ??= globalThis; globalThis.location ??= { search: '', href: 'http://x/', pathname: '/' }; globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {} }); globalThis.addEventListener ??= () => {};
const ctx = { createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h }), putImageData() {} };
globalThis.document ??= { createElement: () => ({ getContext: () => ctx, style: {} }), documentElement: { style: {} }, addEventListener() {}, body: { style: {} } };
import os from 'node:os';
const [pac, L, A, ...ps] = process.argv.slice(2);
const M = await import(pac); const tela = M.makeTela(); tela.resize(+L, +A);
for (const x of ps) { const [h, k] = x.split(':'); const pl = h === '5' ? M.F5.find((p) => p.nr === +k) : M.CONTOS[h].planos[+k - 1];
  const d = pl.d ?? pl.dur ?? 5; const v = []; const n = Math.floor(d * 12);
  for (let i = 0; i < 4; i++) tela.pinta(pl.f(i / 12, i), i);
  for (let i = 0; i < n; i++) { const c0 = process.cpuUsage(); tela.pinta(pl.f(i / 12, i), i); const c = process.cpuUsage(c0); v.push((c.user + c.system) / 1000); }
  const s = [...v].sort((a, b) => a - b); console.log(x, 'n', n, 'media', (v.reduce((a, b) => a + b, 0) / n).toFixed(0), 'mediana', s[n >> 1].toFixed(0), 'p95', s[Math.floor(n * .95)].toFixed(0), 'pior', s[n - 1].toFixed(0), 'carga', os.loadavg()[0].toFixed(1)); }
