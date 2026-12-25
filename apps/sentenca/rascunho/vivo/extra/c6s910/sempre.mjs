import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/package.json')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
const p = await b.newPage({ viewport: { width: 640, height: 360 } });
p.on('pageerror', (e) => console.log('ERRO', e.message));
await p.goto(`http://127.0.0.1:5321/?cap6=1&ir=vistacansada&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded', timeout: 180000 });
await p.waitForFunction(() => window.__mdd?.nao && window.__mdd.boot().mode === 'play' && window.__c6vista, null, { timeout: 400000 });
await p.addStyleTag({ content: '#root *:not(canvas):not(:has(canvas)){visibility:hidden!important}' });
await p.waitForTimeout(8000);
const i = await p.evaluate(() => window.__mdd.rooms().findIndex((r) => r.n.endsWith('Vista Cansada')));
const lida = () => p.evaluate((i) => [window.__mdd.rooms()[window.__mdd.state().room].n, ...window.__mdd.inscriptions()[i].filter((q) => q.w === 'sempre').map((q) => q.read)].join(' '), i);
for (const [n, x, z, a, y, c] of [['s_chega', -2, -22.6, -2.4, 3.4, -18], ['s_lado', -1.5, -20.2, -2.95, 3.45, -20.2], ['s_volta', -2, -18.2, -2.6, 3.5, -22]]) {
  await p.evaluate(([i, x, z, a, y, c]) => window.__mdd.placeIn(i, x, z, Math.atan2(-(a - x), -(c - z)), Math.atan2(y - 3.6, Math.hypot(a - x, c - z)), 2), [i, x, z, a, y, c]);
  await p.waitForTimeout(3000);
  await p.screenshot({ path: `/tmp/claude-0/s/744101831698/scratchpad/c6s910/f/${n}.png`, timeout: 280000 });
  console.log(n, await lida());
}
await b.close(); console.log('fim');
