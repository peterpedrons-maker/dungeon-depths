// uso: node fotos.mjs <ir> <hook> arquivo-de-vistas.json
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/package.json')('playwright');
const [ir, nome, arq] = process.argv.slice(2);
const vistas = JSON.parse(readFileSync(arq, 'utf8'));
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
const p = await b.newPage({ viewport: { width: 800, height: 450 } });
p.on('pageerror', (e) => console.log('ERRO', e.message));
await p.goto(`http://127.0.0.1:5321/?cap5=1&ir=${ir}&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__mdd?.boot?.().mode === 'play', null, { timeout: 90000 });
await p.waitForTimeout(6000);
const i = await p.evaluate((n) => window.__mdd.rooms().findIndex((r) => JSON.stringify(r).includes(n)), nome);
console.log('sala', i, await p.evaluate(() => JSON.stringify(window.__mdd.state())));
await p.evaluate(() => window.__mdd.noHud());
await p.addStyleTag({ content: 'body *:not(:has(canvas)):not(canvas){visibility:hidden!important}' });
for (const [f, x, z, a, y, c, feet, js] of vistas) {
  if (js) await p.evaluate(js);
  await p.evaluate(([i, x, z, a, y, c, feet]) => window.__mdd.placeIn(i, x, z, Math.atan2(-(a - x), -(c - z)), Math.atan2(y - 1.6 - (feet ?? 0), Math.hypot(a - x, c - z)), feet), [i, x, z, a, y, c, feet]);
  await p.waitForTimeout(1800);
  await p.screenshot({ path: `/tmp/claude-0/s/744101831698/scratchpad/s1112/fotos/${f}.png` });
}
await b.close();
