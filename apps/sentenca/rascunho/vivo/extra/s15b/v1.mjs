import { b, abre } from './comum.mjs';
const { p, i, vai } = await abre(640, 360);
await p.waitForTimeout(2500);
const fotos = { entrada: [0.3, -0.9, 0.3, 2.2, -8.8, 1], arco1: [0.4, -0.9, 3.5, 3.6, -1.2, 1], longe: [1.2, -0.9, -1.2, 3.2, -1.3, 1], parede: [-2.5, -5, -7.3, 2.6, -5, 0], porta: [0.3, -5.4, 0.3, 1.6, -8.8, 0], lance1: [3.5, -0.9, 0.3, 1.5, -8.8, 1.7], d2: [6.4, -0.8, 6.3, 4.2, -4, 2.75], lance2: [6.3, -3.4, 0.3, 1.4, -8.8, 3.6], alto: [6.3, -6.2, -3.6, 1, -12.9, 4.5] };
const so = process.argv.slice(2);
for (const [n, a] of Object.entries(fotos)) { if (so.length && !so.includes(n)) continue; await vai(...a); await p.waitForTimeout(900); await p.screenshot({ path: `${n}.png`, timeout: 120000 }); const s = await p.evaluate(() => ({ st: window.__c6vinte().p, c: window.__mdd.perf?.()?.calls ?? window.__mdd.info?.()?.calls })); console.log(n, JSON.stringify(s)); }
await b.close();
