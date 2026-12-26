// node perfil.mjs <pc|cel> <busca> <saida.json> : onde vai o tempo de abrir o jogo na metade de baixo
import { createRequire } from 'module'; const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/')('playwright');
import http from 'http'; import { readFileSync, existsSync, statSync, writeFileSync } from 'fs'; import { extname, join } from 'path';
const D = '/tmp/claude-0/s/744101831698/scratchpad/peso/dist_perfil2'; const [ap, busca, saida] = process.argv.slice(2);
const M = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.wasm': 'application/wasm', '.svg': 'image/svg+xml' };
const sv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]).replace(/^\/dungeon-depths\/sentenca/, ''); if (p === '/' || !p) p = '/index.html'; const f = join(D, p); if (!existsSync(f) || statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': M[extname(f)] ?? 'application/octet-stream' }); r.end(readFileSync(f)); }).listen(5342);
const b = await chromium.launch(); const c = await b.newContext(ap === 'cel' ? { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true } : { viewport: { width: 1280, height: 720 } }); const p = await c.newPage(); const s = await c.newCDPSession(p);
await s.send('Profiler.enable'); await s.send('Profiler.setSamplingInterval', { interval: 2000 }); await s.send('Profiler.start'); const t = Date.now();
await p.goto(`http://127.0.0.1:5342/?${busca}&titulo=0&intro=0&splash=0&lang=pt`); await p.waitForFunction(() => window.__mdd?.three?.()?.renderer?.info?.render?.frame > 5, null, { timeout: 200000, polling: 250 }); const dt = Date.now() - t;
const { profile } = await s.send('Profiler.stop'); const nomes = await p.evaluate(() => window.__mdd.three().rooms.filter(Boolean).length); await b.close(); sv.close();
const N = new Map(profile.nodes.map((n) => [n.id, n])); const self = new Map(); profile.samples.forEach((id, k) => self.set(id, (self.get(id) ?? 0) + profile.timeDeltas[k] / 1000));
const pai = new Map(); for (const n of profile.nodes) for (const f of n.children ?? []) pai.set(f, n.id); const inc = {}, so = {};
for (const [id, ms] of self) { const n = N.get(id); const f = (x) => x.callFrame.functionName || `(anon:${x.callFrame.lineNumber})`; so[f(n)] = (so[f(n)] ?? 0) + ms; const v = new Set(); for (let q = id; q; q = pai.get(q)) { const w = f(N.get(q)); if (!v.has(w)) { v.add(w); inc[w] = (inc[w] ?? 0) + ms; } } }
const top = (o, k) => Object.entries(o).sort((a, b2) => b2[1] - a[1]).slice(0, k).map(([n, v]) => `${Math.round(v)} ${n}`).join(' | ');
console.log(ap, busca, 'carga', dt, 'ms, salas', nomes, '\nPROPRIO', top(so, 30), '\nTOTAL', top(inc, 90)); writeFileSync(saida, JSON.stringify({ dt, so, inc }));
