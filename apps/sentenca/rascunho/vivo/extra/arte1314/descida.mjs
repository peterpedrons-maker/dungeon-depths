// a descida inteira, quadro a quadro: desenhos, triângulos, materiais novos (compilar no meio = engasgo) e o tempo de cada quadro
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/tools/x.mjs')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });
const p = await b.newPage({ viewport: { width: 480, height: 270 } });
await p.goto(`http://127.0.0.1:5321/?cap5=1&ir=oabismo&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__c5abismo && window.__mdd?.boot().mode === 'play', null, { timeout: 200000 });
await p.evaluate(() => { window.__c5abismo.acende(true); window.__mdd.setFlag('nota5'); });
await p.evaluate(()=>new Promise(k=>{const t0=performance.now();let a=t0,n=0;const f=()=>{const t=performance.now();n=t-a<900?n+1:0;a=t;n>=12||t-t0>70000?k():requestAnimationFrame(f)};requestAnimationFrame(f)}));
const L = () => p.evaluate(() => window.__mdd.progs().list.map((x) => JSON.stringify(x)));
const l0 = await L();
await p.evaluate(() => { const i = window.__mdd.state().room; const a = window.__c5abismo.noS(1.2), c = window.__c5abismo.noS(4); window.__mdd.placeIn(i, a.p.x, a.p.z, Math.atan2(-(c.p.x - a.p.x), -(c.p.z - a.p.z)), -0.1, 11); });
await p.waitForTimeout(1500);
await p.keyboard.down('w');
await p.waitForFunction(() => !!window.__c5abismo.indo(), null, { timeout: 120000, polling: 20 });
await p.keyboard.up('w');
const l1 = await L(); console.log('antes de escorregar:', l1.filter((x) => !l0.includes(x)).map((x) => x.slice(0, 200)).join('\n'));
const r = await p.evaluate(() => new Promise((fim) => {
  const o = []; let a = performance.now(); const t0 = a;
  const f = () => { const d = window.__c5abismo.indo(); const t = performance.now(); const q = window.__mdd.perf(); if (!d || t - t0 > 400000) return fim(o); o.push([+d.s.toFixed(2), q.calls, q.tris, window.__mdd.progs().list.length, t - a]); a = t; requestAnimationFrame(f); };
  f();
}));
const l2 = await L(); console.log('na descida:', l2.filter((x) => !l1.includes(x)).map((x) => x.slice(0, 260)).join('\n'));
await b.close();
const med = r.map((x) => x[4]).sort((a, b) => a - b)[r.length >> 1];
console.log('quadros', r.length, 'mediana ms', med.toFixed(0), 'materiais', r[0][3], '→', r.at(-1)[3]);
for (let s = 0; s < 64; s += 4) { const q = r.filter((x) => x[0] >= s && x[0] < s + 4); if (q.length) console.log(String(s).padStart(2), 'des', Math.max(...q.map((x) => x[1])), 'tri', Math.round(Math.max(...q.map((x) => x[2])) / 1000) + 'k', 'pior ms', Math.max(...q.map((x) => x[4])).toFixed(0)); }
r.forEach((x, i) => { if (i && x[3] !== r[i - 1][3]) console.log('material novo em s', x[0], x[3] - r[i - 1][3], x[4].toFixed(0) + 'ms'); if (i && Math.abs(x[1] - r[i - 1][1]) > 60) console.log('salto de desenhos em s', x[0], r[i - 1][1], '→', x[1]); });
