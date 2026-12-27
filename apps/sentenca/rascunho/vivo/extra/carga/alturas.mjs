import { createRequire } from 'node:module'; import { execSync } from 'node:child_process'; import { readFileSync } from 'node:fs';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const bake = JSON.parse(readFileSync('/home/user/dungeon-depths/apps/sentenca/src/scene/mapa_metades.json','utf8'));
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
const p = await b.newPage({ viewport: { width: 320, height: 180 } });
await p.addInitScript(() => { performance.setResourceTimingBufferSize(4000); });
for (const [h, q] of [[0, 'titulo=0&intro=0&splash=0&lang=pt'], [1, 'ir=ponte&titulo=0&intro=0&lang=pt']]) {
  await p.goto('http://127.0.0.1:5321/?' + q, { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => window.__mdd?.three, null, { timeout: 120000, polling: 200 });
  const ys = await p.evaluate(() => window.__mdd.three().rooms.map((r) => [r.name, r.group.position.y, r.group.children.length, r.views?.map((v) => v.room), r.links?.map((l) => l.id)]));
  const m = new Map(bake.flatMap((x) => x.salas).map((x) => [x.k, x.y[0]]));
  let pior = 0; ys.forEach(([n, y, c, v, l], i) => { if (!c) return; const d = Math.abs(y - (m.get('Sala ' + (i + 1)) ?? NaN)); pior = Math.max(pior, d); if (!(d < 1e-6)) console.log(i, n, y, m.get('Sala ' + (i + 1))); if (v || l) console.log('  ', i, n, 'vistas', v ?? '-', 'ligações', l ?? '-'); });
  console.log('metade', h, 'montadas', ys.filter((x) => x[2]).length, 'pior diferença', pior);
}
await b.close();
