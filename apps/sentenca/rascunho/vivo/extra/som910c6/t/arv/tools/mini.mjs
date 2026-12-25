import { createRequire } from 'node:module';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });
const page = await b.newPage({ viewport: { width: 320, height: 180 } }); const er = []; page.on('pageerror', (e) => er.push(e.message));
await page.route(/audioCap6\.ts/, async (r) => { const x = await r.fetch(); let t = await x.text(); for (const f of ['cap6', 'lugar6']) t = t.replace(new RegExp('(export function ' + f + '\\([^)]*\\)\\s*\\{)'), '$1(globalThis.__k ??= []).push(key);'); await r.fulfill({ response: x, body: t }); });
await page.goto('http://127.0.0.1:5321/?cap6=1&ir=malcontado&titulo=0&intro=0&splash=0&lang=pt', { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForFunction(() => window.__c6conta && window.__mdd?.boot().mode === 'play', null, { timeout: 240000 });
await page.keyboard.press('Shift');
const t0 = Date.now(); let encheu = false, vista = false;
while (Date.now() - t0 < 420000 && !encheu) { await page.waitForTimeout(3000); const c = await page.evaluate(() => window.__c6conta().conta); if (c === '0000') vista = true; encheu = await page.evaluate(() => (globalThis.__k ?? []).includes('c6contaEnche')); }
console.log('vazia', vista, 'encheu', encheu, 's', (Date.now() - t0) / 1000, JSON.stringify(await page.evaluate(() => { const o = {}; for (const q of globalThis.__k) o[q] = (o[q] ?? 0) + 1; return o; })), 'audio', JSON.stringify(await page.evaluate(() => window.__mdd.audio?.())).slice(0, 300), 'erros', er);
await b.close(); process.exit(0);
