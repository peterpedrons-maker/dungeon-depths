// uma lousa comum (cap. 1) e a de giz (cap. 2), pelo toque: antes nenhuma abria com o giz na mão
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/')('playwright');
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await (await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true })).newPage();
p.on('pageerror', (e) => console.log('ERRO', e.message));
await p.goto('http://127.0.0.1:5341/?ir=lousa&titulo=0&intro=0&splash=0&lang=pt', { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__mdd?.boot && window.__mdd.boot().mode === 'play', null, { timeout: 400000 });
await p.waitForTimeout(5000);

const f = await p.evaluate(() => window.__mdd.painel().frente(2, 1, 1.6)); console.log(JSON.stringify(f));
await p.evaluate((f) => window.__mdd.place(f[0], f[1], f[2], 0), f);
await p.waitForTimeout(2500);
console.log(JSON.stringify(await p.evaluate(() => [window.__mdd.hud(), window.__mdd.state(), window.__mdd.painel()])).slice(0, 700));
await p.touchscreen.tap(422, 195); await p.waitForTimeout(3500);
console.log('abriu', await p.evaluate(() => window.__mdd.painel().on));
await p.screenshot({ path: '/tmp/claude-0/s/744101831698/scratchpad/seg/f/comum.png', timeout: 180000 });
await b.close();
