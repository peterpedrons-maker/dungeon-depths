import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/tools/x.mjs')('playwright');
const [fim = 'conf', w = '844', h = '390', lang = 'pt'] = process.argv.slice(2); const D = '/tmp/claude-0/s/744101831698/scratchpad/p434/';
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const p = await (await b.newContext({ viewport: { width: +w, height: +h } })).newPage(); p.on('pageerror', (e) => console.log('ERRO', e.message.slice(0, 200)));
await p.goto(`http://127.0.0.1:5341/?cap7=1&ir=paredelisa&gemas=21&titulo=0&intro=0&splash=0&lang=${lang}`, { waitUntil: 'domcontentloaded', timeout: 200000 });
await p.waitForFunction(() => window.__mdd?.boot && window.__mdd.boot().mode === 'play', null, { timeout: 300000 });
await p.evaluate((f) => window.__mdd.fim(f), fim);
await p.waitForFunction(() => window.__mdd.fim()?.planos?.length > 5, null, { timeout: 200000 });
await p.evaluate(() => { const f = window.__mdd.fim(); window.__mdd.fim(undefined, f.planos.length - 1, 600); });
await p.waitForSelector('.final-tela', { timeout: 120000 }); console.log('tela');
const t0 = Date.now(); let ant = '', k = 0;
while (Date.now() - t0 < +(process.argv[6] ?? 110000)) {
  const s = await p.evaluate(() => { const e = document.querySelector('.final-tela'); if (!e) return 'fora'; const g = document.querySelector('.final-pag'); return e.className.replace(/.*f-/, '') + '|' + (g?.innerText ?? '').replace(/\n+/g, ' / '); }).catch(() => 'x');
  if (s !== ant) { ant = s; console.log(((Date.now() - t0) / 1000).toFixed(1), s); if (s === 'fora') break; await p.waitForTimeout(1700); await p.screenshot({ path: `${D}${fim}_${lang}_${w}_${String(k++).padStart(2, '0')}.png` }).catch(() => {}); }
  await p.waitForTimeout(150);
}
await b.close();
