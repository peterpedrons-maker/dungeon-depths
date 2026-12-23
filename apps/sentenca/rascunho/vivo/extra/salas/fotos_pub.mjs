// node fotos.mjs <fase> <a|b|c> [vistas] [cel]
import { createRequire } from 'node:module';
import { SALAS, VISTAS } from './vistas.mjs';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const [, , fase, k, quais = '', cel = ''] = process.argv;
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const page = await (await browser.newContext(cel ? { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true } : { viewport: { width: 1280, height: 720 } })).newPage();
page.on('pageerror', (e) => console.log('ERRO', e.message));
page.on('console', (m) => { const t = m.text(); if (/Shader Error|VALIDATE_STATUS|\[estado\]/.test(t)) console.log('SHADER', t.slice(0, 1500)); });
await page.goto(`http://127.0.0.1:5391/?cap4=1&ir=${SALAS[k]}&splash=0&titulo=0&intro=0&lang=pt`, { waitUntil: 'load' });
await page.waitForFunction(() => window.__mdd?.boot?.().ready && window.__mdd.state().room >= 0, null, { timeout: 240000 });
const ev = (f, a) => page.evaluate(f, a); const w = (ms) => page.waitForTimeout(ms);
await page.addStyleTag({ content: 'body *:not(canvas):not(:has(canvas)){visibility:hidden!important}' });
await w(2500);
const i = await ev(() => window.__mdd.state().room);
console.log('sala', i, JSON.stringify(await ev((i) => ({ s: window.__mdd.state(), w: window.__mdd.where(i) }), i)).slice(0, 300));
await ev(() => {
  const t = window.__mdd.three(); const r = t.renderer; const orig = r.render.bind(r); window.__c = { cena: 0, tri: 0 };
  r.render = (s, c) => { if (s !== t.scene && c.isPerspectiveCamera) return; orig(s, c); if (s === t.scene && c.isPerspectiveCamera && r.info.render.calls > 0) { window.__c.cena = Math.max(window.__c.cena, r.info.render.calls); window.__c.tri = Math.max(window.__c.tri, r.info.render.triangles); } };
});
await ev(() => window.__mdd.tool?.('chalk')).catch(() => {});
for (const [n, v] of Object.entries(VISTAS[k])) {
  if (quais && quais !== '-' && !quais.split(',').includes(n)) continue;
  const [x, y, z, tx, ty, tz] = v;
  await ev(([i, x, y, z, yaw, p]) => { document.activeElement?.blur?.(); const q = window.__mdd.localToWorld(i, x, y, z); window.__mdd.place(q[0], q[2], 0, p, q[1]); window.__mdd.lookIn(i, yaw, p); }, [i, x, y, z, Math.atan2(-(tx - x), -(tz - z)), Math.atan2(ty - (y + 1.6), Math.hypot(tx - x, tz - z))]);
  await w(900); await ev(() => (window.__c = Object.assign(window.__c, { cena: 0, tri: 0 }))); await w(900);
  await page.screenshot({ path: `bruto/${fase}_${k}${n}${cel ? '_cel' : ''}.png`, timeout: 120000 });
  const c = await ev(() => window.__c);
  console.log(fase, k + n, 'chamadas', c.cena, 'tri', c.tri);
}
await browser.close();
