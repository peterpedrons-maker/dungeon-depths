import { b } from './comum.mjs';
const p = await (await b.newContext({ viewport: { width: 320, height: 180 } })).newPage();
const e = [];
p.on('pageerror', (x) => e.push(x.message)); p.on('console', (m) => m.type() === 'error' && e.push(m.text()));
await p.goto('http://127.0.0.1:5321/?titulo=0&intro=0&splash=0&lang=pt', { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__mdd?.boot().mode === 'play', null, { timeout: 150000 });
await p.waitForTimeout(3000);
console.log(await p.evaluate(() => [window.__mdd.rooms().length, window.__mdd.rooms().some((r) => /Vinte|Papel em P/.test(r.n)), !!window.__c6vinte]), 'erros', e);
await b.close();
