import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
let c; try { c = createRequire('/home/user/dungeon-depths/apps/sentenca/tools/x.mjs')('playwright'); } catch { c = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright'); }
const b = await c.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
const p = await b.newPage({ viewport: { width: 640, height: 360 } });
p.on('pageerror', (e) => console.log('ERRO', e.message));
await p.goto('http://127.0.0.1:5321/?cap5=1&ir=bemencerado&titulo=0&intro=0&splash=0&lang=pt', { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__mdd?.entao && window.__mdd.boot().mode === 'play', null, { timeout: 90000 });
const i = await p.evaluate(() => window.__mdd.rooms().findIndex((r) => JSON.stringify(r).includes('Bem Encerado')));
console.log('sala', i);
await p.waitForFunction(() => window.__c5encerado().volta < 0, null, { timeout: 60000 });
const vs = JSON.parse(process.argv[2]);
for (const [n, x, z, a, y, cz, f = 0] of vs) {
  await p.evaluate(([i, x, z, a, b, c, f]) => window.__mdd.placeIn(i, x, z, Math.atan2(-(a - x), -(c - z)), Math.atan2(b - 1.6 - f, Math.hypot(a - x, c - z)), f), [i, x, z, a, y, cz, f]);
  await p.waitForTimeout(900);
  await p.evaluate(() => document.querySelectorAll('body *').forEach((e) => { if (!e.querySelector('canvas') && e.tagName !== 'CANVAS' && /Clique para Jogar|WASD/.test(e.textContent)) e.style.visibility = 'hidden'; }));
  await p.screenshot({ path: `/tmp/claude-0/s/744101831698/scratchpad/s9/f/v_${n}.png` });
}
await b.close();
