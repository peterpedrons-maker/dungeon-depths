import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/tools/x.mjs')('playwright');
const { PNG } = (() => { try { return createRequire('/home/user/dungeon-depths/apps/sentenca/tools/x.mjs')('pngjs'); } catch { return {}; } })();
import { writeFileSync } from 'node:fs';
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const p = await (await b.newContext({ viewport: { width: 960, height: 540 } })).newPage();
p.on('pageerror', (e) => console.log('ERRO', e.message.slice(0, 400)));
await p.goto('http://127.0.0.1:5321/?cap6=1&ir=passocurto&titulo=0&intro=0&splash=0&lang=pt', { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__mdd?.nao && window.__mdd.boot().mode === 'play', null, { timeout: 200000 });
await p.waitForTimeout(2500);
await p.evaluate(() => window.__mdd.noHud(true));
await p.addStyleTag({ content: '#root *{visibility:hidden!important} #root canvas{visibility:visible!important}' });
console.log(await p.evaluate(() => { const T = window.__mdd.three(); const i = window.__mdd.state().room; T.rooms[i].skip(); window.__P = []; window.__G = T.rooms[i + 1].group; window.__G.traverse((o) => { if (o.isMesh && o.material.uniforms?.uAt) window.__P.push(o); }); return [T.rooms[i + 1].name, window.__P.length]; }));
await p.waitForTimeout(3000);
let k = 0;
for (const [x, z, a, y, c] of [[5.15, -11.3, 3.5, 1.35, -13], [5.16, -11.3, 3.51, 1.35, -13], [5.18, -11.3, 3.53, 1.35, -13], [5.12, -11.3, 3.47, 1.35, -13], [5.6, -10.9, 3.5, 1.45, -13], [4.4, -11.6, 3.5, 1.45, -13], [6.4, -9.5, 2.5, 1.5, -13.6], [2, -10, 1, 1.5, -13]]) {
  await p.evaluate(([x, z, a, y, c]) => { const m = window.__mdd; m.placeIn(m.state().room, x, z, Math.atan2(-(a - x), -(c - z)), Math.atan2(y - 1.6, Math.hypot(a - x, c - z)), 0); }, [x, z, a, y, c]);
  await p.waitForTimeout(900);
  for (const v of [1, 0]) {
    await p.evaluate((v) => { for (const o of window.__P) o.visible = !!v; }, v);
    await p.waitForTimeout(450);
    writeFileSync(`s15/w/pt_${k}_${v}.png`, await p.screenshot({ timeout: 120000 }));
  }
  k++;
}
await b.close();
