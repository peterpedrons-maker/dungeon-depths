// os finais parados num instante: node fins.mjs <porta> <pre> '[["conf","giz",1.0],...]'
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/tools/x.mjs')('playwright');
const [porta, pre, qs] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const p = await (await b.newContext({ viewport: { width: 960, height: 540 } })).newPage();
p.on('pageerror', (e) => console.log('ERRO', e.message.slice(0, 500)));
await p.goto(`http://127.0.0.1:${porta}/?cap7=1&ir=paredelisa&gemas=21&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded', timeout: 200000 });
await p.waitForFunction(() => window.__mdd?.boot && window.__mdd.boot().mode === 'play', null, { timeout: 400000 });
await p.addStyleTag({ content: 'body *:not(canvas):not(:has(canvas)){visibility:hidden!important}' });
await p.waitForTimeout(2000); let id = null, P;
for (const [f, plano, t] of JSON.parse(qs)) {
  if (f !== id) { id = f; await p.evaluate((f) => window.__mdd.fim(f), f); await p.waitForFunction(() => window.__mdd.fim()?.i >= 0, null, { timeout: 300000 }); P = await p.evaluate(() => window.__mdd.fim().planos.map((x) => x[0])); }
  const i = P.indexOf(plano); await p.evaluate(([f, i, t]) => window.__mdd.fim(undefined, i, t, true), [f, i, t]); await p.waitForTimeout(2500);
  await p.screenshot({ path: `${pre}_${f}_${plano}_${t}.png`, timeout: 120000 }); console.log(f, plano, t, JSON.stringify(await p.evaluate(() => { const e = window.__mdd.fim(); return [e.plano, e.t]; })));
}
await b.close();
