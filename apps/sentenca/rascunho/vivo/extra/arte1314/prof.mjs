// node prof.mjs sala base : onde o carregamento gasta
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/tools/x.mjs')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });
const p = await b.newPage({ viewport: { width: 640, height: 360 } });
const c = await p.context().newCDPSession(p);
await c.send('Profiler.enable'); await c.send('Profiler.setSamplingInterval', { interval: 5000 }); await c.send('Profiler.start');
const t0 = Date.now();
await p.goto(`${process.argv[3]}/?cap5=1&ir=${process.argv[2]}&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded' });
const ok = await p.waitForFunction(() => window.__mdd?.boot().mode === 'play', null, { timeout: 85000 }).then(() => 1, () => 0);
console.log('pronto', ok, ((Date.now() - t0) / 1000).toFixed(1));
const { profile } = await c.send('Profiler.stop');
await b.close();
const N = new Map(profile.nodes.map((n) => [n.id, n])); const self = new Map();
profile.samples.forEach((s, i) => self.set(s, (self.get(s) ?? 0) + profile.timeDeltas[i] / 1000));
const pai = new Map(); for (const n of profile.nodes) for (const k of n.children ?? []) pai.set(k, n.id);
const f = {}, tot = {};
for (const [id, ms] of self) { const n = N.get(id).callFrame; const nm = (n) => n.functionName + ' ' + n.url.split('/').pop().split('?')[0]; f[nm(n)] = (f[nm(n)] ?? 0) + ms; const v = new Set(); for (let q = id; q; q = pai.get(q)) v.add(nm(N.get(q).callFrame)); for (const x of v) tot[x] = (tot[x] ?? 0) + ms; }
const top = (o, n) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => (v / 1000).toFixed(1) + ' ' + k).join('\n');
console.log('— próprio\n' + top(f, 14)); console.log('— total\n' + top(tot, 45));
