import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--mute-audio'] });
const p = await b.newPage({ viewport: { width: 320, height: 180 } });
await p.goto('http://127.0.0.1:5321/?cap6=1&ir=papeldeseda&titulo=0&intro=0&splash=0&lang=pt', { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__mdd?.nao && window.__mdd.boot().mode === 'play', null, { timeout: 200000 });
await p.waitForTimeout(3000);
const i = await p.evaluate(() => window.__mdd.rooms().findIndex((r) => JSON.stringify(r).includes('Papel de Seda')));
await p.keyboard.press('4'); await p.waitForTimeout(600);
console.log(Object.keys(await p.evaluate(() => Object.fromEntries(Object.keys(window.__mdd).map((k) => [k, 1])))).join(' '));
for (const s of [1, -1]) {
  await p.evaluate(([i, s]) => window.__mdd.placeIn(i, 5.4, -6.4 + 2.2 * s, s > 0 ? 0 : Math.PI, -0.02, 0), [i, s]);
  await p.waitForTimeout(400);
  await p.evaluate(() => window.__mdd.act());
  for (let k = 0; k < 8; k++) { await p.waitForTimeout(150); console.log(JSON.stringify(await p.evaluate(() => ({ t: window.__mdd.troca?.(), d: window.__mdd.quiz().why.dieState, die: window.__mdd.die?.() })))); }
  await p.waitForTimeout(2500);
}
await b.close();
