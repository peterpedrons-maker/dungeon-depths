import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/package.json')('playwright');
const [ir, gancho, ...vs] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
const p = await b.newPage({ viewport: { width: 960, height: 540 } });
p.on('pageerror', (e) => console.log('ERRO', e.message));
p.on('console', (m) => m.type() === 'error' && console.log('console:', m.text().slice(0, 300)));
await p.goto(`http://127.0.0.1:5321/?cap6=1&ir=${ir}&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded', timeout: 180000 });
await p.waitForFunction((g) => window.__mdd?.nao && window.__mdd.boot().mode === 'play' && window[g], gancho, { timeout: 240000 });
await p.addStyleTag({ content: '#root *:not(canvas):not(:has(canvas)){visibility:hidden!important}' });
await p.waitForTimeout(9000);
const i = await p.evaluate((ir) => window.__mdd.rooms().findIndex((r) => r.n.endsWith(ir === 'malcontado' ? 'Mal Contado' : 'Vista Cansada')), ir);
for (const v of vs) {
  const [n, ...q] = v.split(':'); const [x, z, a, b2, c, f] = q[0].split(',').map(Number);
  await p.evaluate(([i, x, z, a, b, c, f]) => window.__mdd.placeIn(i, x, z, Math.atan2(-(a - x), -(c - z)), Math.atan2(b - 1.6 - f, Math.hypot(a - x, c - z)), f), [i, x, z, a, b2, c, f || 0]);
  await p.waitForTimeout(2500);
  await p.screenshot({ path: `/tmp/claude-0/s/744101831698/scratchpad/c6s910/f/${n}.png` });
}
console.log(await p.evaluate((g) => JSON.stringify(window[g]()), gancho));
await b.close();
