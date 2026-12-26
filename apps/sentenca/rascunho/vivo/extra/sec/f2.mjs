// node f.mjs <prefixo> <plano:t,plano:t...> [W H touch]   env AR='{"1":[...9]}'
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/')('playwright');
const [pre, ff, W = 640, H = 360, touch] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await b.newPage({ viewport: { width: +W, height: +H }, hasTouch: !!touch, isMobile: !!touch });
page.on('pageerror', (e) => console.log('erro', e.message.slice(0, 300)));
page.on('console', (m) => (m.type() === 'error' || m.text().startsWith('AR')) && console.log('console', m.text().slice(0, 600)));
await page.addInitScript((a) => { window.__ar = a ? JSON.parse(a) : undefined; }, process.env.AR ?? '');
if (process.env.CFG) await page.addInitScript((c) => localStorage.setItem('mdd-config-v1', c), process.env.CFG);
await page.goto('http://127.0.0.1:5321/?cap7=1&ir=paredelisa&titulo=0&intro=0&splash=0&lang=pt', { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => window.__mdd?.boot && window.__mdd.boot().mode === 'play', null, { timeout: 240000 });
const t0 = Date.now();
await page.evaluate(() => void window.__mdd.fim('lancar'));
await page.waitForFunction(() => window.__mdd.fim()?.planos?.length > 5, null, { timeout: 200000 });
const pl = await page.evaluate(() => window.__mdd.fim().planos);
let k = 0;
for (const x of ff.split(',')) {
  const [n, t] = x.split(':');
  const i = pl.findIndex((p) => p[0] === n);
  await page.evaluate(([i, t]) => void window.__mdd.fim(undefined, i, t, true), [i, +t]);
  await page.waitForFunction((i) => window.__mdd.fim()?.i === i, i, { timeout: 280000 });
  await page.waitForTimeout(900);
  await page.screenshot({ path: `/tmp/claude-0/s/744101831698/scratchpad/sec/${pre}_${String(k++).padStart(2, '0')}_${n}_${t}.png`, timeout: 180000 });
}
console.log('s', (Date.now() - t0) / 1000, JSON.stringify(await page.evaluate(() => { const p = window.__mdd.fimPreparo(); return p && { ms: p.ms, maior: p.maior, falhou: p.falhou, onde: p.onde, lentas: [...p.lentas].sort((a,b)=>b[1]-a[1]).slice(0,60).filter((x)=>/lancar 1[012]/.test(x[0])) }; })));
await b.close();
