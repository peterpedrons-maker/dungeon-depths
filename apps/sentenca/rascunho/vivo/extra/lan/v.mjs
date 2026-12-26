// telemóvel deitado; com o giz na mão; o filme real, congelado em 20 instantes
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/')('playwright');
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });
const p = await (await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true })).newPage();
await p.goto('http://127.0.0.1:5321/?cap7=1&ir=paredelisa&gemas=21&titulo=0&intro=0&splash=0&lang=pt', { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__mdd?.boot && window.__mdd.boot().mode === 'play' && window.__c7parede, null, { timeout: 400000 });
await p.waitForTimeout(3000);
await p.evaluate(() => window.__mdd.tool('chalk')); await p.waitForTimeout(1500);
console.log('antes: faixa', await p.evaluate(() => !!document.querySelector('.lookzone')));
await p.evaluate(() => window.__mdd.fim('lancar'));
await p.waitForFunction(() => window.__mdd.fim()?.planos?.length > 5, null, { timeout: 200000 });
await p.waitForTimeout(1500);
console.log('na cena: faixa', await p.evaluate(() => !!document.querySelector('.lookzone')), 'giz', await p.evaluate(() => window.__mdd.state().tool));
const q = [['le', 3], ['salta', 3], ['salta', 5.5], ['giz', 1.6], ['giz', 4], ['juiz', 0.6], ['juiz', 2.6], ['conta', 1.5], ['portas', 1], ['portas', 4.5], ['caderno', 3.5], ['cubo', 2], ['cubo', 4.6], ['cubo', 6.8], ['rola', 2], ['rola', 6], ['rola', 11.5], ['ponto', 2.5], ['queda', 3], ['folha', 6]];
let k = 0;
for (const [pl, t] of q) {
  await p.evaluate(([pl, t]) => window.__mdd.fim(undefined, pl, t, true), [pl, t]);
  await p.waitForFunction(([pl, t]) => { const f = window.__mdd.fim(); return f && f.plano === pl && f.t >= t - 0.05; }, [pl, t], { timeout: 90000 }).catch(() => console.log('demorou', pl, t));
  await p.waitForTimeout(500);
  await p.screenshot({ path: `/tmp/claude-0/s/744101831698/scratchpad/lan/${String(k++).padStart(2, '0')}_${pl}.png`, timeout: 90000 });
}
await b.close();
