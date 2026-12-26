// node mede6.mjs <pacote> <larg> <alt> <h:plano>...  -> ms por quadro (mediana, media, p95), 12 passos/s em ordem, 1 volta de aquecimento parcial
globalThis.window ??= globalThis; globalThis.location ??= { search: '', href: 'http://x/', pathname: '/' }; globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {} }); globalThis.addEventListener ??= () => {};
const ctx = { createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h }), putImageData() {} };
globalThis.document ??= { createElement: () => ({ getContext: () => ctx, style: {} }), documentElement: { style: {} }, addEventListener() {}, body: { style: {} } };
import os from 'node:os';
const [L, A, ...xs] = process.argv.slice(2); const Ms = { a: await import("./antes5.mjs"), d: await import("./depois5.mjs") }; const Ts = {}; for (const z in Ms) { Ts[z] = Ms[z].makeTela(); Ts[z].resize(+L, +A); }
// xs = a:5:6 d:5:6 a:4:10 ... quadro a quadro, intercalados (a mesma carga para todos)
const F = xs.map((x) => { const [z, h, k] = x.split(':'); const pl = h === '5' ? Ms[z].F5.find((p) => p.nr === +k) : Ms[z].CONTOS[h].planos[+k - 1]; return { x, z, pl, v: [] }; });
const cpu = () => { const c = process.cpuUsage(); return (c.user + c.system) / 1000; };
for (let v = 0; v < 1; v++) for (let i = 0; i < 90; i++) for (const f of F) { const n = Math.floor(f.pl.d * 12); if (i >= n) continue; const c = cpu(); const w = performance.now(); Ts[f.z].pinta(f.pl.f(i / 12, i), i); f.v.push([cpu() - c, performance.now() - w]); }
for (const f of F) { const s = (j) => { const q = f.v.slice(3).map((a) => a[j]).sort((a, b) => a - b); return `media ${(q.reduce((a, b) => a + b, 0) / q.length).toFixed(0)} mediana ${q[q.length >> 1].toFixed(0)} p95 ${q[Math.floor(q.length * .95)].toFixed(0)}`; }; console.log(f.x.padEnd(8), 'cpu', s(0), '| relogio', s(1)); }
console.log(os.loadavg());
