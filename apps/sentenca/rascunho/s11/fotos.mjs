// node fotos.mjs <pasta> <json: [[nome, x,z, a,b,c, pes, lajes?]...]> [sala] [w h]
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/package.json')('playwright');
const [,, pasta, js, sala = 'pescoco', nome = 'Pescoço Duro', W = '960', H = '540'] = process.argv;
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] }).catch(() => chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] }));
const p = await b.newPage({ viewport: { width: +W, height: +H }, ...(process.env.CEL ? { hasTouch: true, isMobile: true, userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 Chrome/126 Mobile Safari/537.36' } : {}) }); p.on('pageerror', (e) => console.log('ERRO', e.message));
await p.addInitScript(() => { const g = Storage.prototype.getItem; const r = JSON.stringify(Object.fromEntries(Array.from({ length: 40 }, (_, k) => [`q${k}`, { tries: 1, ok: true, wait: false }]))); Storage.prototype.getItem = function (k) { return /quiz/.test(k) ? r : g.call(this, k); }; });
await p.goto(`http://127.0.0.1:5321/?cap6=1&ir=${sala}&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__mdd?.nao && window.__mdd.boot().mode === 'play', null, { timeout: 240000 }); await p.waitForTimeout(6000);
const i = await p.evaluate((n) => window.__mdd.rooms().findIndex((r) => JSON.stringify(r).includes(n)), nome);
for (const [n, x, z, a, y, c, pes = 0, faz] of JSON.parse(js)) {
  if (faz) await p.evaluate((f) => new Function(f)(), faz);
  await p.evaluate(([i, x, z, a, y, c, pes]) => window.__mdd.placeIn(i, x, z, Math.atan2(-(a - x), -(c - z)), Math.atan2(y - 1.6 - pes, Math.hypot(a - x, c - z)), pes), [i, x, z, a, y, c, pes]);
  await p.waitForTimeout(2500);
  await p.evaluate(() => { for (const e of document.querySelectorAll('div')) if (/^Clique para jogar/.test(e.textContent ?? '') ) e.style.opacity = '0'; });
  await p.screenshot({ path: `${pasta}/${n}.png` });
  console.log(n, JSON.stringify(await p.evaluate(() => window.__mdd.gfx?.()?.calls ?? window.__mdd.state?.().calls ?? null)));
}
await b.close();
