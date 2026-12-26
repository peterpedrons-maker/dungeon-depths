import { createRequire } from 'module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/')('playwright');
import http from 'http'; import { readFileSync, existsSync, statSync } from 'fs'; import { extname, join } from 'path';
const D = process.env.DIST || '/tmp/claude-0/s/744101831698/scratchpad/pubdist';
const M = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.wasm': 'application/wasm', '.svg': 'image/svg+xml' };
const sv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]).replace(/^\/dungeon-depths\/sentenca/, ''); if (p === '/' || !p) p = '/index.html'; const f = join(D, p); if (!existsSync(f) || statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': M[extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f)); }).listen(0);
const U = `http://127.0.0.1:${sv.address().port}/dungeon-depths/sentenca/`;
for (const [n, q] of [['metade A', ''], ['B hoje (cap 4)', 'ir=pedrasolta'], ['B com 5, 6 e 7', 'cap7=1&ir=pedrasolta']]) {
  const b = await chromium.launch({ args: ['--enable-precise-memory-info', '--js-flags=--expose-gc'] });
  const p = await (await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true })).newPage();
  const t = Date.now();
  await p.goto(`${U}?${q}&titulo=0&intro=0&splash=0&lang=pt`);
  await p.waitForFunction(() => window.__mdd?.three?.()?.renderer?.info?.render?.frame > 5, null, { timeout: 300000 });
  const dt = Date.now() - t; await p.waitForTimeout(4000);
  const r = await p.evaluate(() => { gc?.(); const R = window.__mdd.three(); const i = R.renderer.info; let m = 0, tx = new Set(), by = 0; R.rooms.forEach((x) => x && m++); const s = R.scene; s?.traverse((o) => { const ms = [].concat(o.material ?? []); ms.forEach((q) => Object.values(q).forEach((v) => v?.isTexture && tx.add(v))); }); tx.forEach((v) => { const g = v.image; if (g?.width) by += g.width * g.height * 4; }); return { salas: m, geos: i.memory.geometries, tex: i.memory.textures, texCena: tx.size, texMB: +(by / 1048576).toFixed(1), heapMB: +(performance.memory.usedJSHeapSize / 1048576).toFixed(0) }; });
  console.log(n, 'carga', dt, 'ms', JSON.stringify(r)); await b.close();
}
sv.close();
