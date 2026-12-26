// uso: node f7.mjs <pre> <sala> v1,v2…   vistas em vistas7.json: { sala: { nome: [x,z, olha x,y,z, pés, js?, ms?] } }
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/tools/x.mjs')('playwright');
const [pre, sala, quais] = process.argv.slice(2);
const V = JSON.parse(readFileSync(new URL('./vistas7.json', import.meta.url), 'utf8'))[sala];
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const p = await (await b.newContext({ viewport: { width: +(process.env.VW || 640), height: +(process.env.VH || 360) }, hasTouch: !!process.env.TOQUE, isMobile: !!process.env.TOQUE })).newPage();
p.on('pageerror', (e) => console.log('ERRO', e.message.slice(0, 600)));
p.on('console', (m) => m.type() === 'error' && console.log('CONSOLE', m.text().slice(0, 900)));
if (process.env.FLAGS) await p.addInitScript((f) => { window.__flags7 = f.split(','); }, process.env.FLAGS);
await p.goto(`http://127.0.0.1:${process.env.PORTA || 5321}/?cap7=1&ir=${sala}&titulo=0&intro=0&splash=0&lang=pt${process.env.MAIS || ''}`, { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__mdd?.nao && window.__mdd.boot().mode === 'play', null, { timeout: 240000 });
await p.waitForTimeout(3000);
await p.evaluate(() => window.__mdd.noHud?.(true));
if (!process.env.HUD) await p.addStyleTag({ content: 'body *:not(canvas):not(:has(canvas)){visibility:hidden!important}' });
const i = await p.evaluate(() => window.__mdd.state().room);
for (const q of quais.split(',')) {
  const c = V[q]; if (!c) { console.log('sem vista', q); continue; }
  if (c[6]) { await p.evaluate(([i, s]) => new Function('i', s)(i), [i, c[6]]); }
  await p.evaluate(([i, x, z, a, y, c, f]) => window.__mdd.placeIn(i, x, z, Math.atan2(-(a - x), -(c - z)), Math.atan2(y - 1.6 - f, Math.hypot(a - x, c - z)), f), [i, ...c.slice(0, 6)]);
  await p.waitForTimeout(c[7] ?? 1300);
  await p.screenshot({ path: `${pre}_${q}.png`, timeout: 180000 });
  console.log(q, JSON.stringify(await p.evaluate(() => new Promise((ok) => { const T = window.__mdd.three(); const r = T.renderer; const o = r.render; r.render = function (s, c) { const [a, t] = [r.info.render.calls, r.info.render.triangles]; o.call(this, s, c); if (s !== T.scene) return; r.render = o; ok([r.info.render.calls - a, r.info.render.triangles - t]); }; }))));
}
await b.close();
