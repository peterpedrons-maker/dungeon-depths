import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/tools/x.mjs')('playwright');
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });
const p = await b.newPage({ viewport: { width: 256, height: 144 } });
p.on('pageerror', (e) => console.log('ERRO', e.stack.slice(0, 700)));
p.on('console', (m) => m.type() === 'error' && console.log('CONSOLE', m.text().slice(0, 500)));
await p.goto('http://127.0.0.1:5347/?cap7=1&ir=descida&titulo=0&intro=0&splash=0&lang=pt', { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__mdd?.boot && window.__mdd.boot().mode === 'play', null, { timeout: 240000 });
const i = await p.evaluate(() => window.__mdd.state().room);
const cdp = await p.context().newCDPSession(p); await cdp.send('Profiler.enable'); await cdp.send('Profiler.start'); const t0 = Date.now(); await p.evaluate(() => { window.__q = 0; const f = () => (window.__q++, requestAnimationFrame(f)); f(); window.dispatchEvent(new KeyboardEvent('keydown', { key: 'w', code: 'KeyW', bubbles: true })); });
for (let k = 0; k < 40; k++) { const c0 = Date.now(); console.log(((Date.now() - t0) / 1000).toFixed(1), JSON.stringify(await p.evaluate((i) => { const q = window.__mdd.where(i); const n = window.__q; window.__q = 0; return [+q.x.toFixed(2), +q.z.toFixed(2), 'quadros ' + n, window.__mdd.boot().mode]; }, i))); await p.waitForTimeout(3000); if (Date.now() - t0 > 115000) break; }
const { profile } = await cdp.send('Profiler.stop'); const self = new Map(); const dt = profile.timeDeltas; const id = new Map(profile.nodes.map((n) => [n.id, n])); const pai = new Map(); for (const n of profile.nodes) for (const c of n.children ?? []) pai.set(c, n.id);
const tot = new Map(); profile.samples.forEach((q, k) => { const vis = new Set(); let c = q; const f0 = id.get(q).callFrame; const nm = (f) => f.functionName + ' ' + f.url.split('/').pop().split('?')[0] + ':' + f.lineNumber; self.set(nm(f0), (self.get(nm(f0)) ?? 0) + dt[k]); while (c) { const m = nm(id.get(c).callFrame); if (!vis.has(m)) { vis.add(m); tot.set(m, (tot.get(m) ?? 0) + dt[k]); } c = pai.get(c); } });
for (const M of [self, tot]) { console.log('--'); [...M].sort((a, b) => b[1] - a[1]).slice(0, 22).forEach(([n, v]) => console.log((v / 1e6).toFixed(1), n)); }
await b.close();
