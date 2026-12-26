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
const q = [['salta', 5.5], ['giz', 1.6], ['juiz', 1.2], ['conta', 1.5], ['portas', 2.5], ['caderno', 3.5], ['cubo', 4.6], ['rola', 5.2], ['rola', 11.5], ['ponto', 2.5], ['queda', 3], ['folha', 6]];
let k = 0; const N = await p.evaluate(() => { const l = window.__mdd.fim().planos; return l.map((x) => (Array.isArray(x) ? x[0] : x.nome ?? x)); }); console.log(N.join()); 
for (const [pl, t] of q) {
  await p.evaluate(([pl, t]) => window.__mdd.fim(undefined, pl, t, true), [N.indexOf(pl), t]);
  await p.waitForFunction((pl) => window.__mdd.fim()?.plano === pl, pl, { timeout: 30000 }).catch(() => console.log('demorou', pl)); await p.waitForTimeout(1800);
  await p.waitForTimeout(500);
  await p.screenshot({ path: `/tmp/claude-0/s/744101831698/scratchpad/lan/${String(k++).padStart(2, '0')}_${pl}.png`, timeout: 90000 });
}
await b.close();
